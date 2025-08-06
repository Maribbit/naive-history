<template>
  <div class="about-content">
    <n-p>
      In this website, I try to make historical events from different civilizations and themes
      <b>comparable to each other</b>.
    </n-p>
    <n-p>
      You can <b>drag tags to create tracks</b> and click <b>"Sync"</b> to experience their
      connections.
    </n-p>
    <n-p>
      The core code of this website's date handling module has been open sourced (<a
        href="https://github.com/Maribbit/fuzzy-date-ts"
        target="_blank"
        class="custom-link"
        >fuzzy-date-ts</a
      >) and published as an
      <a href="https://www.npmjs.com/package/fuzzy-date-ts" target="_blank" class="custom-link"
        >NPM package</a
      >.
    </n-p>
    <n-p>
      As a history novice, I used large language models to generate this website's
      <a href="https://github.com/Maribbit/naive-history-data" target="_blank" class="custom-link"
        >dataset</a
      >, which has also been open sourced. If you find any data errors, please feel free to submit
      an issue.
    </n-p>
    <n-p>More related links:</n-p>
    <ul class="links-list">
      <li>
        <a href="https://github.com/tusen-ai/naive-ui" target="_blank" class="custom-link"
          >Naive UI</a
        >
        - The UI component library used by this website
      </li>
      <li>
        <a href="https://github.com/Maribbit" target="_blank" class="custom-link">Maribbit</a> -
        Author's GitHub profile
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { NP } from 'naive-ui'
</script>

<style scoped>
.about-content {
  line-height: 1.6;
}

.custom-link {
  color: var(--primary-color, #18a058);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
  border-bottom: 1px solid transparent;
}

.custom-link:hover {
  color: var(--primary-color-hover, #36ad6a);
  border-bottom-color: var(--primary-color-hover, #36ad6a);
  text-decoration: none;
}

.custom-link:active {
  color: var(--primary-color-pressed, #0c7a43);
}

.links-list {
  padding-left: 20px;
}

.links-list li {
  margin-bottom: 8px;
}
</style>
