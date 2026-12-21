<script lang="ts">
	import moment from 'moment';
	import type { Post } from '$lib/interfaces/post';

	export let posts: Post[];

	// Same format as the Short takes dates, so the two lists line up.
	const formatDate = (unix: number) => {
		const date = moment(unix);
		return date.format(date.isSame(moment(), 'year') ? 'MMM D' : 'MMM D, YYYY');
	};
</script>

<ol class="m-0 p-0">
	{#each posts as post}
		<li
			class="list-none m-0 grid sm:grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 px-2 py-4 border-b
				border-zinc-200 dark:border-zinc-800
				hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 transition-colors"
		>
			{#if post.published}
				<time
					datetime={moment(post.published).format('YYYY-MM-DD')}
					class="pt-0.5 text-sm sm:text-base whitespace-nowrap text-zinc-500 dark:text-zinc-400"
				>
					{formatDate(post.published)}
				</time>
			{/if}
			<div class="min-w-0">
				<a href={post.url} class="font-bold text-lg sm:text-xl text-zinc-800 dark:text-zinc-200">
					{post.title}
				</a>
				{#if post.description}
					<p class="m-0 mt-1">{post.description}</p>
				{/if}
				<div class="mt-1 text-sm sm:text-base text-zinc-500 dark:text-zinc-400">
					{[post.readingTime.text, ...(post.tags ?? [])].join(' · ')}
				</div>
			</div>
		</li>
	{/each}
</ol>
