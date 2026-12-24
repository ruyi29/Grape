import type Swup from "swup";
import "@swup/scroll-plugin";

declare global {
	interface Window {
		swup?: Swup;
		__shironeNavigationBound?: boolean;
		__shironeSidebarBound?: boolean;
		PagefindHighlight?: new (options: { highlightParam: string }) => unknown;
	}
}

export interface SearchResult {
	url: string;
	meta: {
		title: string;
	};
	excerpt: string;
	content?: string;
	word_count?: number;
	filters?: Record<string, unknown>;
	anchors?: Array<{
		element: string;
		id: string;
		text: string;
		location: number;
	}>;
	weighted_locations?: Array<{
		weight: number;
		balanced_score: number;
		location: number;
	}>;
	locations?: number[];
	raw_content?: string;
	raw_url?: string;
	sub_results?: Array<{
		title: string;
		url: string;
		excerpt: string;
		anchor?: { element: string; id: string; text: string; location: number };
	}>;
}
