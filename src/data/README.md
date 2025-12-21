# 事件集规范化指南

## 一、事件标题与描述

事件是一个具有时间、标题、描述的对象。（时间信息不在本章节范围内）

我们可以使用以下规则来限定事件的格式和语义构造。

1. 事件标题要简短，中文不得超过15个汉字，英文不得超过7个单词且尽量小于35个字符。
2. 事件标题中不得包含句号、逗号等断句符号。
3. 事件标题应当是对描述的概括陈述，不可超出描述的范围。
4. 事件描述要精准，视角客观，陈述事实，仅说明事件的具体过程，不可包含前因后果、评价等主观因素。
5. 事件描述不宜过长，中文不得超过200个汉字及符号，英文不得超过700个字符。
6. 事件描述可以使用换行符\n来切分较长的描述文字。

示范：

- 中文标题：秦始皇统一六国
- 中文描述：该年，秦军兵临齐国都城临淄（今山东淄博），齐王建未作抵抗，直接归降，齐国灭亡。至此，韩、赵、魏、楚、燕、齐六国均被秦国兼并，战国时代结束。\n秦王嬴政在咸阳召集群臣，议定新称号，确立“皇帝”尊号，自称“始皇帝”，并废除分封制，推行郡县制。\n嬴政颁布诏令，推行全国统一的文字（小篆）、货币（圆形方孔钱）、度量衡标准及交通规范（车同轨）。
- 英文标题：Qin Shi Huang Unifies China
- 英文描述：In that year, Qin forces reached Qi's capital, Linzi (now Zibo, Shandong). Qi King Jian surrendered without resistance, and Qi fell. With this, the six states—Han, Zhao, Wei, Chu, Yan, and Qi—were annexed by Qin, ending the Warring States period.\nIn Xianyang, King Ying Zheng convened his court, adopted the title "Emperor," proclaiming himself "First Emperor" (Shi Huang). He abolished feudalism, implementing the prefecture-county system.\nYing Zheng issued decrees standardizing script (Small Seal), currency (round coins with square holes), weights and measures, and transportation (uniform axle widths).

## 二、标签标题与描述

标签是一个具有名称、描述、颜色的对象。

一个标签可以与多个事件关联，一个事件也可以关联多个标签。

我们先规定它的格式。

1. 标签名要简短，中文不得超过15个汉字，英文不得超过7个单词且尽量小于35个字符。
2. 标签名中不得包含句号、逗号等断句符号。
3. 标签描述不宜过长，中文不得超过200个汉字及符号，英文不得超过700个字符。
4. 标签描述可以使用换行符\n来切分较长的描述文字。
5. 标签颜色是一个16进制的RGB值，不可设置透明度。

比起事件，标签的语义限制相对宽松，可以描述任何对象。

以下面几种对象为例。

- 人物：说明人物的生卒年月、活动区域、社会关系等。
- 抽象概念：例如战争、政治、科技等议题，应当考虑如何较为准确地定义它们。
- 地理信息：例如“亚洲”、“欧洲”等。但需要注意，大多数日常使用的地理名词其实属于抽象概念。

标签颜色的语义高度自由，它可以随意选择、或凭借个人主观感受，也可以设计一些规范。

人物标签示范：

- 中文名称：嬴政
- 中文描述：秦始皇嬴政（公元前259年－公元前210年），战国末期秦国君主，后成为中国历史上首位完成大一统的皇帝。其活动区域主要集中于秦国核心地带（今陕西关中地区），后扩展至统一后的秦帝国全境（涵盖当时已知的中原及周边地区）。他是秦庄襄王之子，生母为赵姬，相国吕不韦曾担任其仲父，长子扶苏、少子胡亥为其直系继承人。
- 英文名称：Ying Zheng
- 英文描述：Qin Shi Huang (Ying Zheng) (259 BCE – 210 BCE) was the ruler of the state of Qin during the late Warring States period and later became the first emperor of a unified China. His primary sphere of activity was centered in the Qin heartland (modern-day Shaanxi's Guanzhong region), later expanding across the entire Qin Empire (encompassing the known Central Plains and surrounding territories). He was the son of King Zhuangxiang of Qin, with Zhao Ji as his mother. The chancellor Lü Buwei acted as his regent early in his reign, and his direct heirs included his eldest son, Fusu, and his youngest son, Huhai.
