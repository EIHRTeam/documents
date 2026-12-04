---
title: Schema 的驗證範圍
description: 瞭解 XSD 1.0 的結構驗證、轉換器補充驗證，以及兩者接受的 XML 寫法有何差異。
order: 2
pageType: reference
---

XSD 檢查 XML 的元素、屬性和巢狀結構。轉成 Wiki JSON 時，`@eihrteam/xml` 也會檢查取決於章節模式、元素位置或欄位內容的規則。編輯完條目後，可以先用 XSD 檢查結構，再執行轉換器確認條目能否轉換。

## 轉換器補充驗證的規則

根元素的子元素可以任意排序，`<chapters>` 可以出現多次。XSD 宣告各種子元素的結構，由轉換器確認 `<itemId>`、`<metainfo>` 和 `<description>` 是否齊全。轉換器也會檢查以下規則。

- `table="true"` 的章節必須直接包含 `<table>`。`audio="true"` 的章節需包含直接的 `<audios>` 子元素或音訊分頁，每個音訊分頁必須恰好包含一個 `<audios>`。`dialog="true"` 的章節不能同時啟用其他模式，且至少要有一筆對話記錄。
- 對話分支的第一則訊息必須為 `side="me"`，最後一則必須為 `side="other"`。第一則訊息不能包含 `<image>`。
- 轉換器會檢查複雜表格的表頭位置、儲存格座標、跨列和跨欄、格線覆蓋及欄寬。省略 `widths` 時，轉換器會依受支援的章節大小和邏輯欄數計算預設欄寬。
- 省略圖片的 `<id>` 或 `<format>` 時，轉換器會嘗試從 `<url>` 中的檔名推斷缺少的欄位。
- `<publicMeta>` 可以為空。若有內容，內容必須是 JSON 物件。

## 轉換器接受的寬鬆寫法

轉換器在某些位置會忽略無法辨識的空元素，例如正文中的 `<unused/>`。如果 `<metainfo>` 中有多個 `<name>`，轉換器會讀取第一個。XSD 會回報這兩種結構問題。編輯條目時，可以移除未知元素，並為每個只接受單一值的欄位保留一個元素。

## 範例

將各個範例分別儲存為 `item.xml`，並使用 [XSD Schema 頁面](../)中的指令驗證。接著執行 v1.0.0 的轉換器，比較結果。

```sh
npx --yes --package=@eihrteam/xml@1.0.0 xml convert --from xml --to json --input item.xml
```

### 缺少必填的條目 ID

這個條目有中繼資訊和描述，缺少 `<itemId>`。

```xml invalid
<sklandDocument>
    <metainfo>
        <name>範例條目</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description/>
</sklandDocument>
```

條目通過 XSD 驗證。轉換器會回報缺少 `<itemId>`。在根元素下加入實際的條目 ID，再執行轉換指令。

### 描述中包含未知空元素

這個條目的 `<description>` 包含一個轉換器會忽略的空元素。

```xml xsd-invalid
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>範例條目</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>範例文字<unused/></description>
</sklandDocument>
```

XSD 會回報 `<unused>` 不是允許的子元素。轉換器會忽略該元素並保留描述文字。移除 `<unused/>` 後，兩項檢查都能通過。

## 另請參閱

- [XSD Schema](../)
- [線上 Playground](../../guides/playground/)
