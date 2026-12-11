<!-- A section heading in the typeface page's lower half, after Kontrapunkt
     Type's ("Glyph Overview", "Information"). The rules above and below it went
     on 2026-12-11, at the user's request ("OpenType Featuresセクションのタイトル
     上下の細い線不要。Glyph Overview、Informationなども同様"). -->
<script lang="ts">
	let { title }: { title: string } = $props();
</script>

<div class="SectionHeading">
	<h2 class="SectionHeading__title">{title}</h2>
</div>

<style>
	.SectionHeading {
		padding: 10px 0 12px;
	}

	.SectionHeading__title {
		margin: 0;
		font-size: 22px;
		line-height: 1.2;
		font-weight: var(--fw-regular);
		letter-spacing: 0;
		color: var(--color-text);
	}
</style>
