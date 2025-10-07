<template>
  <article class="about-content" lang="zh-CN">
    <section class="description">
      <p>本数据集旨在让不同文明、不同主题的历史事件能够<strong>互相比较</strong>。</p>
      <p>
        你可以<strong>拖拽标签以创建轨道</strong> 、点击<strong>"同步"</strong>
        来体验它们的联系。还可以点击游戏按钮，挑战自己对历史事件的了解。
      </p>
    </section>

    <section class="technical-info">
      <p>刷新网页时，你创建的轨道不会丢失，因为它们被保存在浏览器的本地存储中。</p>
      <p>如果想要清除它们🧹，请点击侧边栏的重置按钮。</p>
    </section>

    <section class="technical-info">
      <p>
        作为一个历史盲，本网站的<a
          href="https://github.com/Maribbit/naive-history-data"
          target="_blank"
          rel="noopener noreferrer"
          class="custom-link"
          >数据集</a
        >是我用大语言模型 🤖 生成的。如果发现数据有误，欢迎提交issue。
      </p>
    </section>

    <section class="related-links">
      <h3>更多相关链接 🔗：</h3>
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
            📅 - 日期处理模块的核心代码
          </li>
          <li>
            <a
              href="https://github.com/tusen-ai/naive-ui"
              target="_blank"
              rel="noopener noreferrer"
              class="custom-link"
              >Naive UI</a
            >
            🎨 - 本网站使用的UI组件库
          </li>
          <li>
            <a
              href="https://github.com/Maribbit"
              target="_blank"
              rel="noopener noreferrer"
              class="custom-link"
              >Maribbit</a
            >
            👨‍💻 - 作者的GitHub主页
          </li>
        </ul>
      </nav>
    </section>
  </article>
</template>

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
