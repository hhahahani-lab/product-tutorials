# Yaloka 管理角色中心 · 资料和谐 PRD

[App 内 H5 原型](https://hhahahani-lab.github.io/product-tutorials/manager-center/#moderation-h5) · [PC 原型](https://hhahahani-lab.github.io/product-tutorials/manager-center/#moderation-pc) · [管理角色中心双端 PRD](PRD.md)

管理者在 App 发现团队成员已发布的违规内容后，可在管理角色中心直接重置或清空该项资料。H5 和 PC 共用权限、处理结果和历史记录。

## 1. 团队管理 · 成员详情

**操作路径**　团队管理 → 选择成员的最高角色 → 在当前名单搜索 UID → 成员详情（Details）→ 资料管理（Content Management）。

- 沿用分角色查询，支持输入部分 UID 数字，仅搜索当前角色名单。找到成员后，查看该成员当前生效的个人资料和房间资料。
- 成员列表、搜索结果和下级名单均只在成员的**最高角色**下提供详情、封禁或解封、封禁记录入口。兼任身份可查看对应业务数据，点击头像、昵称或整行均不能进入详情。PC 独立的 Ban Records 按最高角色归档。
- 和谐权限与资料审核权限分别判断。仅经理（Manager）和超管（Super Admin）可和谐本人管理范围内其他成员的资料。无和谐权限时隐藏资料管理模块。本人兼任身份无成员操作入口。

## 2. 可处理的资料

每次仅处理一项。图片可查看大图，文字可查看全文。已清空或已恢复默认的资料项不可重复处理。

| 分类 | 资料项 | 操作 | 生效结果 |
| --- | --- | --- | --- |
| 个人资料 Profile | 头像 Avatar | Reset | 恢复默认头像 |
| | 昵称 Nickname | Reset | 恢复系统默认昵称 |
| | 个人简介 Bio | Clear | 清空简介 |
| 房间资料 Room | 房间封面 Room Cover | Reset | 恢复默认封面 |
| | 房间名称 Room Name | Reset | 沿用后台和谐规则，重置为 `User{UID}`，其中 `{UID}` 为房主 UID，前缀与 UID 之间不加空格 |
| | 房间公告 Announcement | Clear | 清空公告 |
| | 房间背景 Room Background | Reset | 恢复默认背景，同时禁用当前违规的自定义背景 |

### 自定义房间背景

仅禁用用户上传的违规自定义背景，平台提供的系统背景和装扮背景不在禁用范围内。违规背景从该用户的可选图库中移除，不能再次选用。和谐记录保留原图供追溯。重新上传的背景须审核通过后才可使用。房间背景按 9∶16 竖图展示。

## 3. 确认与生效

1. 管理者在成员详情核对对象和当前内容，选择 Reset 或 Clear。二次确认时明确操作和资料项，仅需填写和谐原因。原因为必填，不能全为空白。提交前始终提示 **This reason will be sent to the member.**
2. 确认时复核操作权限、成员归属、最高角色和所选内容。若已无权操作、成员归属或最高角色发生变化、内容已更新或已被处理，则终止操作，提示并刷新。取消或未成功处理时，不改资料、不生成和谐记录、不发送通知。
3. 确认成功后立即生效，无需平台复审。同一 UID 的所有身份同步更新该项资料，其他资料及账号状态保持不变。

### 与待审核申请的关系

和谐仅处理当前生效的资料，与待审核申请相互独立。即使待审内容与被和谐内容相同，原申请也继续审核，待办数量不因和谐改变。

已有待审申请和用户后续提交的申请均沿用原审核流程。审核通过后展示获批内容，待审或拒绝时不改变当前生效内容。

### 用户通知

每次和谐成功后，系统向被处理成员发送一条消息。消息写明实际执行和谐的管理者、被处理的资料项、处理结果、原因及重新提交方式。

| 操作 | 英文系统消息 |
| --- | --- |
| Reset | {role} {nickname} (UID {operatorUid}) reset your {item} to the default.<br>Reason: {reason}<br>You can edit it and submit it again for review. |
| Clear | {role} {nickname} (UID {operatorUid}) cleared your {item}.<br>Reason: {reason}<br>You can edit it and submit it again for review. |

- {role}、{nickname}、{operatorUid} 分别取操作人执行和谐时的角色（Manager 或 Super Admin）、昵称和 UID，与本次和谐记录一致。
- {item} 为被处理资料项的英文名称，{reason} 为操作人填写的和谐原因。

## 4. 资料审核 · 和谐记录

- 每次和谐成功后，Review Info 在对应资料项下单独新增一条 **Moderated** 记录。点击 View history 可按成员 UID 和资料项查看和谐记录。
- PC 状态筛选仅提供 All statuses、Pending、Approved、Rejected、Moderated。H5 保留 Pending 和 History 两个页签，History 汇总 Approved、Rejected 和 Moderated。
- 记录保留成员或房间、成员 UID、资料项、原内容、处理后结果、和谐原因、操作人（角色、昵称、UID）及操作时间（UTC+5）。支持回看原图和完整文本。和谐记录只读，不计入 Pending 或待办数量，不改写原审批记录。
- 和谐记录与原审批记录统一查询，是否独立建表由研发确定。
