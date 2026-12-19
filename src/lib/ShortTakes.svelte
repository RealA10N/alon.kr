<script lang="ts">
	import moment from 'moment';
	import { BLUESKY_HANDLE, BLUESKY_PROFILE_URL, type BlueskyPost } from '$lib/bluesky/feed';

	export let posts: BlueskyPost[];

	const formatDate = (iso: string) => {
		const date = moment(iso);
		return date.format(date.isSame(moment(), 'year') ? 'MMM D' : 'MMM D, YYYY');
	};
</script>

<section aria-labelledby="short-takes" class="mt-12">
	<div
		class="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 pb-2
			border-zinc-800 dark:border-zinc-200"
	>
		<h2 id="short-takes" class="m-0">Short takes</h2>
		<a
			href={BLUESKY_PROFILE_URL}
			aria-label="@{BLUESKY_HANDLE} on Bluesky"
			class="inline-flex items-center gap-1.5 text-sm sm:text-base no-underline
				text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200"
		>
			<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
				<path
					d="M6 4.2c2.5 1.9 5.2 5.7 6 7.8.8-2.1 3.5-5.9 6-7.8 1.8-1.3 4.7-2.4 4.7.9 0 .7-.4 5.5-.6 6.3-.8 2.8-3.6 3.5-6.2 3.1 4.5.8 5.6 3.3 3.2 5.8-4.7 4.8-6.7-1.2-7.2-2.7l-.1-.3-.1.3c-.5 1.5-2.6 7.5-7.2 2.7-2.4-2.5-1.3-5 3.2-5.8-2.6.4-5.4-.3-6.2-3.1-.2-.8-.6-5.6-.6-6.3 0-3.3 2.9-2.2 4.7-.9z"
				/>
			</svg>
			@{BLUESKY_HANDLE}
		</a>
	</div>

	<ol class="m-0 p-0">
		{#each posts as post}
			<li
				class="list-none m-0 grid sm:grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 px-2 py-4 border-b
					border-zinc-200 dark:border-zinc-800
					hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 transition-colors"
			>
				<a
					href={post.url}
					class="pt-0.5 text-sm sm:text-base no-underline whitespace-nowrap
						text-zinc-500 dark:text-zinc-400 hover:underline"
					title="Open on Bluesky"
				>
					<time datetime={post.createdAt}>{formatDate(post.createdAt)}</time>
				</a>
				<div class="min-w-0">
					<p dir="auto" class="m-0 whitespace-pre-line text-zinc-800 dark:text-zinc-200">
						{#each post.segments as segment}{#if segment.href}<a href={segment.href}
									>{segment.text}</a
								>{:else}{segment.text}{/if}{/each}
					</p>
					{#if post.link}
						<div class="mt-2 text-sm sm:text-base text-zinc-500 dark:text-zinc-400">
							↳ <a href={post.link.href}>{post.link.title}</a> · {post.link.host}
						</div>
					{/if}
					{#if post.likes > 0}
						<div
							class="mt-1 inline-flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400"
						>
							<svg
								width="13"
								height="13"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								role="img"
								aria-label="Likes"
							>
								<path
									d="M12 20s-7-4.4-9.3-8.8A5.2 5.2 0 0 1 12 6.3a5.2 5.2 0 0 1 9.3 4.9C19 15.6 12 20 12 20z"
								/>
							</svg>
							{post.likes}
						</div>
					{/if}
				</div>
			</li>
		{/each}
	</ol>

	<div class="mt-3 text-right">
		<a href={BLUESKY_PROFILE_URL} class="text-zinc-800 dark:text-zinc-200">All posts on Bluesky →</a
		>
	</div>
</section>
