<script lang="ts">
import IconButton from "@components/atoms/action/IconButton.svelte";
import SearchPanel from "@components/atoms/blog/SearchPanel.svelte";
import SearchBar from "@components/molecules/SearchBar.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { url } from "@utils/url-utils.ts";
import { onMount } from "svelte";
import type { SearchResult } from "@/global";

interface Pagefind {
	options: (options: {
		excerptLength: number;
		highlightParam: string;
	}) => Promise<void>;
	search: (query: string) => Promise<{
		results: Array<{ data: () => Promise<SearchResult> }>;
	}>;
}

let keywordDesktop = "";
let keywordMobile = "";
let result: SearchResult[] = [];
let desktopExpanded = false;
let latestRequest = 0;
let searchStatus: "idle" | "loading" | "empty" | "unavailable" = "idle";
let currentStatusMessage = "";
let pagefindPromise: Promise<Pagefind> | undefined;

$: panelResults = result.flatMap((page) => {
	const sections = page.sub_results
		?.filter((section) => section.anchor)
		.slice(0, 3);
	if (!sections?.length) {
		return [{ url: page.url, title: page.meta.title, excerpt: page.excerpt }];
	}
	return sections.map((section) => ({
		url: section.url,
		title: page.meta.title,
		sectionTitle: section.title,
		excerpt: section.excerpt,
	}));
});

const loadPagefind = (): Promise<Pagefind> => {
	const scriptUrl = url("/pagefind/pagefind.js");
	pagefindPromise ??= import(/* @vite-ignore */ scriptUrl)
		.then(async (pagefind: Pagefind) => {
			await pagefind.options({
				excerptLength: 20,
				highlightParam: "highlight",
			});
			return pagefind;
		})
		.catch((error) => {
			pagefindPromise = undefined;
			throw error;
		});
	return pagefindPromise;
};

const setPanelVisibility = (show: boolean, isDesktop: boolean): void => {
	const panel = document.getElementById("search-panel");
	if (!panel || !isDesktop) return;

	if (show) {
		panel.classList.remove("float-panel-closed");
	} else {
		panel.classList.add("float-panel-closed");
	}
};

const search = async (keyword: string, isDesktop: boolean): Promise<void> => {
	const request = ++latestRequest;
	const query = keyword.trim();
	result = [];
	if (!query) {
		searchStatus = "idle";
		setPanelVisibility(false, isDesktop);
		return;
	}

	if (!import.meta.env.PROD) {
		searchStatus = "unavailable";
		setPanelVisibility(true, isDesktop);
		return;
	}

	searchStatus = "loading";
	setPanelVisibility(true, isDesktop);

	try {
		const pagefind = await loadPagefind();
		if (request !== latestRequest) return;

		const response = await pagefind.search(query);
		const matches = await Promise.all(
			response.results.map((item) => item.data()),
		);
		if (request !== latestRequest) return;

		result = matches;
		searchStatus = matches.length > 0 ? "idle" : "empty";
	} catch (error) {
		if (request === latestRequest) {
			searchStatus = "unavailable";
			console.error("Search error:", error);
		}
	}
};

const togglePanel = (): void => {
	const panel = document.getElementById("search-panel");
	if (!panel) return;
	const isOpen = !panel.classList.toggle("float-panel-closed");
	if (isOpen) void search(keywordMobile, false);
	else {
		++latestRequest;
		searchStatus = "idle";
	}
};

const collapseDesktop = (): void => {
	++latestRequest;
	searchStatus = "idle";
	setPanelVisibility(false, true);
};

const resolveStatusMessage = (status: typeof searchStatus): string => {
	switch (status) {
		case "loading":
			return i18n(I18nKey.searchLoading);
		case "empty":
			return i18n(I18nKey.searchNoResults);
		case "unavailable":
			return i18n(I18nKey.searchUnavailable);
		default:
			return "";
	}
};

$: currentStatusMessage = resolveStatusMessage(searchStatus);

onMount(() => {
	const resetForNavigation = () => {
		++latestRequest;
		keywordDesktop = "";
		keywordMobile = "";
		result = [];
		searchStatus = "idle";
		desktopExpanded = false;
		document
			.getElementById("search-panel")
			?.classList.add("float-panel-closed");
	};

	document.addEventListener("swup:visit:start", resetForNavigation);
	return () => {
		document.removeEventListener("swup:visit:start", resetForNavigation);
	};
});

$: void search(keywordMobile, false);
$: if (desktopExpanded) void search(keywordDesktop, true);
</script>

<!-- 桌面搜索：SearchBar 分子（40px 图标按钮，hover/点击展开成胶囊搜索条） -->
<SearchBar
    bind:value={keywordDesktop}
    id="search-input-desktop"
    name="search-desktop"
    placeholder={i18n(I18nKey.search)}
    bind:expanded={desktopExpanded}
    oncollapse={collapseDesktop}
/>

<!-- toggle btn for phone/tablet view -->
<IconButton
    icon="material-symbols:search"
    label={i18n(I18nKey.search)}
    id="search-switch"
    size="small"
    shape="round"
    onclick={togglePanel}
    class="lg:!hidden !w-10 !h-10 active:scale-90 !text-[1.25rem]"
/>

<!-- search panel（blog/SearchPanel 原子；开合由调用方 classList 控制，与 DisplaySettings 同款） -->
<SearchPanel
    id="search-panel"
    class="float-panel float-panel-closed absolute md:w-[30rem] top-20 left-4 md:left-[unset] right-4"
    bind:query={keywordMobile}
    results={panelResults}
    placeholder={i18n(I18nKey.search)}
    hideInputOnDesktop
    statusMessage={currentStatusMessage}
    busy={searchStatus === "loading"}
/>
