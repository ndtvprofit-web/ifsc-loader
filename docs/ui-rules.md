# UI Rules

These rules are part of the design specification and are **mandatory**. Do not reinterpret them or substitute your own spacing measurements.

---

# DESIGN LINK: https://xd.adobe.com/view/9189c520-a1e7-4138-a909-2412983fdf10-c4da/screen/38385751-8edb-4088-8f13-6cb5a1946db1/specs/
refer to this for every design block. go throguh this, download it if you want, once downloaded do not re download, and always refer to elements from this sheet we have to make, all css styling also u can download/ view them and make accordingly. this is ultimate goal. 

# 1. Gap Measurement

Whenever I specify the **gap between two elements**, I always mean:

> **The shortest distance between the closest borders of the two elements.**

Never measure:

* center-to-center
* baseline-to-baseline
* padding-to-padding
* margin-to-margin

Always measure **border-to-border**.

### Example

If I say:

> Gap between Text A and Text B = **1px**

It means:

* Bottom edge of Text A's bounding box
* to
* Top edge of Text B's bounding box

must equal exactly **1px**.

The bounding box is the rectangle that fully encloses the rendered text.

```
+------------+
|  Text A    |
+------------+

    1 px

+------------+
|  Text B    |
+------------+
```

This same rule applies to **every pair of UI elements**, including:

* text ↔ text
* icon ↔ text
* image ↔ text
* card ↔ card
* button ↔ button
* section ↔ section
* container ↔ child

Always measure using the **closest facing edges**.

---

# 2. Text Reference Rule

Sometimes I will write only the beginning of a text, for example:

```
"Popular..."
```

This is **not** the complete text.

Instead, you must:

1. Look through the screenshot(s) or design reference that I specify.
2. Find the text whose beginning matches the provided prefix.
3. Copy the **entire** text exactly as shown in the reference.
4. Use that full text in the implementation.

Do **not**:

* invent the remaining words
* paraphrase
* shorten
* modify capitalization
* modify punctuation

Always copy the text exactly as it appears in the reference.

Example:

If I write

```
Popular...
```

and the screenshot contains

```
Popular Searches Near You
```

then you must use

```
Popular Searches Near You
```

---

# 3. Screenshot Is the Source of Truth

Whenever I reference a screenshot, Figma design, or UI image:

* inspect it carefully
* zoom if necessary
* match text exactly
* match spacing exactly
* match alignment exactly

Do not make assumptions if the design already provides the answer.

---

# 4. No Interpretation

These measurements are absolute.

Do not substitute your own understanding of spacing.

Whenever I mention:

* gap
* spacing
* distance
* offset

assume I am referring to the **minimum border-to-border distance between the two elements**, unless I explicitly state otherwise.

#ULTIMATE GOAL: to create ui element looking exactly like the screenshot part of that block. 