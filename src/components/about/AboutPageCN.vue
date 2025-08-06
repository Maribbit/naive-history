<template>
  <div class="about-content">
    <p>在这个网站里，我试着让不同文明、不同主题的历史事件能够<b>互相比较</b>。</p>
    <p>你可以<b>拖拽标签以创建轨道</b>、点击<b>"同步"</b>来体验它们的联系。</p>
    <p>
      本网站日期处理模块的核心代码已经开源（<a
        href="https://github.com/Maribbit/fuzzy-date-ts"
        target="_blank"
        class="custom-link"
        >fuzzy-date-ts</a
      >），并作为<a
        href="https://www.npmjs.com/package/fuzzy-date-ts"
        target="_blank"
        class="custom-link"
        >NPM包</a
      >发布。
    </p>
    <p>
      作为一个历史盲，我使用大语言模型生成了本网站的<a
        href="https://github.com/Maribbit/naive-history-data"
        target="_blank"
        class="custom-link"
        >数据集</a
      >，也已开源。如果发现数据有误，欢迎提交issue。
    </p>
    <p>更多相关链接：</p>
    <ul class="links-list">
      <li>
        <a href="https://github.com/tusen-ai/naive-ui" target="_blank" class="custom-link"
          >Naive UI</a
        >
        - 本网站使用的UI组件库
      </li>
      <li>
        <a href="https://github.com/Maribbit" target="_blank" class="custom-link">Maribbit</a> -
        作者的GitHub主页
      </li>
    </ul>
  </div>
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
