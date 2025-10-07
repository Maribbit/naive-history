<template>
  <article class="about-content" lang="en">
    <section class="description">
      <p>
        This dataset aims to make historical events from different civilizations and themes
        <strong>comparable to each other</strong> .
      </p>
      <p>
        You can <strong>drag tags to create tracks</strong> and click <strong>"Sync"</strong>
        to experience their connections. You can also click the game button to challenge your
        knowledge of historical events.
      </p>
    </section>

    <section class="technical-info">
      <p>
        When you refresh the webpage, the tracks you created will not be lost because they are saved
        in the browser's local storage.
      </p>
      <p>If you want to clear them 🧹, please click the reset button in the sidebar.</p>
    </section>

    <section class="technical-info">
      <p>
        As a history novice, this website's
        <a
          href="https://github.com/Maribbit/naive-history-data"
          target="_blank"
          rel="noopener noreferrer"
          class="custom-link"
          >dataset</a
        >
        was generated using large language models 🤖. If you find any data errors, please feel free
        to submit an issue.
      </p>
    </section>

    <section class="related-links">
      <h3>More related links 🔗:</h3>
      <nav>
        <ul class="links-list">
          <li>
            <a
              href="https://www.npmjs.com/package/fuzzy-date-ts"
              target="_blank"
              rel="noopener noreferrer"
              class="custom-link"
              >fuzzy-date-ts</a
            >
            📅 - Core code for the date handling module
          </li>
          <li>
            <a
              href="https://github.com/tusen-ai/naive-ui"
              target="_blank"
              rel="noopener noreferrer"
              class="custom-link"
              >Naive UI</a
            >
            🎨 - The UI component library used by this website
          </li>
          <li>
            <a
              href="https://github.com/Maribbit"
              target="_blank"
              rel="noopener noreferrer"
              class="custom-link"
              >Maribbit</a
            >
            👨‍💻 - Author's GitHub profile
          </li>
        </ul>
      </nav>
    </section>
  </article>
</template>

<script setup lang="ts"></script>

<style scoped>
.about-content {
  padding: 8px;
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

.links-list {
  list-style-type: disc;
  padding-left: 20px;
}

.links-list li {
  margin-bottom: 8px;
}

h3 {
  color: var(--text-color-1);
  margin-bottom: 12px;
  font-size: 1rem;
}

section {
  margin-bottom: 1rem;
}
</style>
