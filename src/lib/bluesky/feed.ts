// Recent posts from Bluesky, read from the public AppView API (no key needed).
// The home page renders on the server, so this runs there; results are cached
// in memory so a page view never waits on Bluesky more than once per TTL.

export const BLUESKY_HANDLE = 'alon.kr';
export const BLUESKY_PROFILE_URL = `https://bsky.app/profile/${BLUESKY_HANDLE}`;

const API = 'https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed';
const TTL_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 3000;
const RETRY_MS = 60 * 1000;

/** A run of post text; links carry their target. */
export interface Segment {
	text: string;
	href?: string;
}

export interface BlueskyPost {
	url: string;
	createdAt: string;
	segments: Segment[];
	likes: number;
	/** A link card attached to the post. */
	link?: { href: string; title: string; host: string };
}

interface Facet {
	index: { byteStart: number; byteEnd: number };
	features: { $type: string; uri?: string; did?: string; tag?: string }[];
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** Facets index UTF-8 bytes, so slice the encoded text. */
const toSegments = (text: string, facets: Facet[] = []): Segment[] => {
	const bytes = encoder.encode(text);
	const segments: Segment[] = [];
	let at = 0;
	const sorted = [...facets].sort((a, b) => a.index.byteStart - b.index.byteStart);
	for (const { index, features } of sorted) {
		if (index.byteStart < at || index.byteEnd > bytes.length) continue;
		const feature = features[0];
		const href =
			feature?.$type === 'app.bsky.richtext.facet#link'
				? feature.uri
				: feature?.$type === 'app.bsky.richtext.facet#mention'
				? `https://bsky.app/profile/${feature.did}`
				: feature?.$type === 'app.bsky.richtext.facet#tag'
				? `https://bsky.app/hashtag/${encodeURIComponent(feature.tag ?? '')}`
				: undefined;
		if (!href) continue;
		if (index.byteStart > at)
			segments.push({ text: decoder.decode(bytes.slice(at, index.byteStart)) });
		segments.push({ text: decoder.decode(bytes.slice(index.byteStart, index.byteEnd)), href });
		at = index.byteEnd;
	}
	if (at < bytes.length) segments.push({ text: decoder.decode(bytes.slice(at)) });
	return segments;
};

const hostOf = (href: string) => {
	try {
		return new URL(href).hostname.replace(/^www\./, '');
	} catch {
		return href;
	}
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toPost = (item: any): BlueskyPost => {
	const { post } = item;
	const rkey = post.uri.split('/').pop();
	const external =
		post.embed?.$type === 'app.bsky.embed.external#view' ? post.embed.external : undefined;
	let segments = toSegments(post.record.text, post.record.facets);

	let link: BlueskyPost['link'];
	if (external?.uri) {
		link = {
			href: external.uri,
			title: external.title || hostOf(external.uri),
			host: hostOf(external.uri)
		};
		// The card shows the link, so drop it from the end of the text.
		const last = segments[segments.length - 1];
		if (last?.href === external.uri) segments = segments.slice(0, -1);
		const tail = segments[segments.length - 1];
		if (tail && !tail.href) tail.text = tail.text.trimEnd();
	}

	return {
		url: `${BLUESKY_PROFILE_URL}/post/${rkey}`,
		createdAt: post.record.createdAt,
		segments,
		likes: post.likeCount ?? 0,
		link
	};
};

let cache: { at: number; posts: BlueskyPost[] } | undefined;

/** The newest posts, own posts only (no replies or reposts). Never throws: on failure, the last good result or nothing. */
export const getRecentPosts = async (limit = 5): Promise<BlueskyPost[]> => {
	if (cache && Date.now() - cache.at < TTL_MS) return cache.posts.slice(0, limit);
	try {
		const params = new URLSearchParams({
			actor: BLUESKY_HANDLE,
			filter: 'posts_no_replies',
			limit: '30'
		});
		const res = await fetch(`${API}?${params}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
		if (!res.ok) throw new Error(`Bluesky answered ${res.status}`);
		const { feed } = await res.json();
		const posts = (feed ?? []).filter((item: { reason?: unknown }) => !item.reason).map(toPost);
		cache = { at: Date.now(), posts };
	} catch (error) {
		console.warn('Could not load Bluesky posts:', error);
		// Keep what we had (if anything) and try again in a minute, not on every request.
		cache = { at: Date.now() - TTL_MS + RETRY_MS, posts: cache?.posts ?? [] };
	}
	return cache?.posts.slice(0, limit) ?? [];
};
