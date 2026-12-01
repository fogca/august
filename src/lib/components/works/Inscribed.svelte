<!-- Copy with its inscriptions (TEMPVS·ET·FORMA) set as on the coins: the
     case-sensitive forms raise the interpunct to the middle of the capitals
     (works.ts, inscriptions()). Inline: put it inside the element that
     carries the copy's own style. -->
<script lang="ts">
	import { inscriptions } from '$lib/data/works.js';

	let { text }: { text: string } = $props();
	const parts = $derived(inscriptions(text));
</script>

{#each parts as part, i (i)}{#if part.caps}<span class="Inscribed">{part.text}</span
		>{:else}{part.text}{/if}{/each}

<style>
	.Inscribed {
		font-feature-settings:
			'kern' 1,
			'liga' 1,
			'case' 1;
		letter-spacing: 0.04em;
	}
</style>
