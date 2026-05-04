# 问卷平台

本系统是一个可以自定义问题的web问卷平台

## 问卷组织结构

一份问卷是由若干个Subsections组成的。每个Subsection具有若干个Questions。

```json
{
    "intro": "This is the grand intro for the questionare",
    "subsections": [],
}
```

### Subsection

Subsection可以是Plain或者Scale，分别代表一般Subsection和心理量表Subsection。

心理量表Subsection只可以由Likert类型的问题组成。该部分完成后除过向后端发送原始数据之外，还会发送量表总积分，以及在提交后，在前端向用户展示量表结果。

目前只考虑支持SAS/SDS之类的量表。

因此还需要定义一个总分到展示结果的映射。

```json
{
    "type": "plain",
    "intro": "This is an intro",
    "questions": [],
},
{
    "type": "scale",
    "intro": "This is another intro",
    "questions": [],
    "result_mapping": [
        { "range": [0, 10], "result": "Low" },
        { "range": [11, 20], "result": "Medium" },
        { "range": [21, 30], "result": "High" },
    ]
}
```

### Question

#### 单选

```json
{
    "type": "sc",
    "question": "Question thyself",
    "options": [
        "Option A", "Option B", "Option C", "Option D",
    ],
    "include_arb_input": true,
    "arb_input_hint": "Other (Please Specify)",
    "shuffle": true,
    "optional": false,
}
```

用户可任意输入的应该时刻放置在选项列表最后。

#### 多选

```json
{
    "type": "mc",
    "question": "Question thyself again!",
    "options": [
        "Option A", "Option B", "Option C", "Option D",
    ],
    "include_arb_input": true,
    "arb_input_hint": "Other (Please Specify)",
    "shuffle": true,
    "optional": false,
}
```

用户可任意输入的应该时刻放置在选项列表最后。

#### Likert

```json
{
    "type": "likert",
    "question": "How dost thou like questioning thyself",
    "question_reverse": "How less dost thou like questioning thyself",
    "options": 5,
    "shuffle": true,
    "optional": false,
}
```

从1开始计分，计分依据是原始问题。

#### 文本

```json
{
    "type": "text",
    "optional": true,
}


