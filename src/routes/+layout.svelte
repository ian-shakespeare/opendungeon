<script lang="ts">
  import type { LayoutProps } from "./$types";
  import "./layout.css";

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <link rel="icon" href="/favicon.svg" />
  <title>OpenDungeon</title>
</svelte:head>

<div class="h-full bg-aurora-gray-1400">
  {@render children()}
</div>
