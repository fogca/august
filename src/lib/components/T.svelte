<!--
  One string in each language the site has (2026-12-11, Japanese added): the
  English, and French or Japanese when there is a translation. Writes the
  .i18n wrapper that base.css shows and hides from <html data-lang>, so the
  right language paints before hydration. For attributes (alt, aria-label,
  placeholder, <title>) use t() from $lib/state/lang.svelte instead.

    <T en="Buy a licence." ja="ライセンスを購入する。" />
-->
<script lang="ts">
	interface Props {
		en: string;
		fr?: string;
		ja?: string;
	}

	let { en, fr, ja }: Props = $props();
</script>

<span class="i18n"><span lang="en">{en}</span>{#if fr}<span lang="fr">{fr}</span>{/if}{#if ja}<span lang="ja">{ja}</span>{/if}</span>
