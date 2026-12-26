# 叙线

用于整理视觉小说剧情分支的离线白板。直接打开 index.html，或在 Android 8.0 及以上系统安装 Xuxian.apk。请使用更新过的 Chrome 或 Android System WebView（建议 110 以上）。

## 使用

- 左下角切换项目。先选目录，再添加白板、角色或子文件夹。
- 拖动卡片排版，滚轮或双指缩放。工具栏的叠卡按钮可选剧情、选择、起止和备注。
- 输入 @人名 引用角色，阅读时隐藏 @。输入 \@ 显示普通 @。
- 在卡片中添加多条白板跳转，每条可独立命名。目标白板顶部的来源按钮可返回对应卡片。
- 齿轮设置提供外观、点阵、吸附、字号及项目 JSON 导入导出。

项目保存在当前浏览器或应用本地，卸载、清除数据或迁移设备前请逐个导出。导入会新建项目。应用不请求网络权限。

## 构建与验证

Windows PowerShell 7.2+，使用 JDK 11 和 Android SDK Platform 34、Build Tools 34.0.0，指定 JAVA_HOME 与 ANDROID_HOME 后运行 ./build.ps1。首次构建在 signing 目录生成本地签名密钥和密码，请妥善备份并保密。自行签名的 APK 无法直接覆盖不同签名的安装版本。

在项目根目录安装 Playwright 并准备 Chrome 后运行 node qa/verify.cjs，覆盖桌面及模拟触屏操作。
