# IM Events 分类展示 1.0

Yaloka App · Message → Events

[移动端 Demo](index.html) · [活动分类管理](../../../admin/index.html#/activity/groupList) · [Banner 后台管理](../../../admin/index.html#/atlasesList/data)

## 分类展示

Events 顶部复用 Contacts 的左对齐胶囊样式，按后台配置展示图标和当前语言的分类名称。1.0 依次预置「用户活动」和「平台活动」，英文分别为 `User`、`Platform`。

用户切换分类后，只查看该分类下对本人可见、正在进行的活动。分类内保留原 Banner 排序。**「活动通知」开关不影响 Banner 在 IM Events 的展示或归属。**

活动结束或下架后移出列表。倒计时和点击进入活动详情沿用[现有 Events 规则](https://github.com/hhahahani-lab/product-tutorials/blob/7e34215edc75ac3331b999c309df273dd7a20b34/features/im-events/PRD.md)。从详情返回时保留原分类和浏览位置。

## 后台配置

### 活动管理 → 活动分类管理

参考「礼物管理 → 礼物分类管理」。运营可以新增、编辑分类，在列表直接切换是否显示。修改分类配置保留已有 Banner 的归属。

| 配置项 | 规则 |
| --- | --- |
| 类别名称 | 必填，支持配置繁体、英语、阿拉伯语、波斯语、泰语、土耳其语、西班牙语、印尼语名称 |
| 分类图标 | 每个分类可独立上传和更换图标 |
| 权重 | 数值越大越靠前，新增默认 0，仅影响分类顺序 |
| 是否显示 | 两个预置分类默认显示，新增分类默认不显示。隐藏后客户端不展示该分类及其 Banner，后台仍可按该分类查询 |

### 活动管理 → Banner 后台管理

- 存量 Banner 默认归入「平台活动」。如需调整，由运营在对应 Banner 的编辑页手动修改「活动分类」。
- 新增、编辑 Banner 时，在「活动通知」上方增加必填单选项「活动分类」。运营为每条 Banner 选择一个分类，编辑时回显原分类。
- 列表展示活动分类，支持按分类筛选。改分类后，Banner 从原分类移入新分类，只展示一次。
