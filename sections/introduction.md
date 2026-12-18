# Introduction

This document is a module as part of the [[[ADR]]].

Resource collections can be unreasonably large for a single response.
With pagination, a segment of the resources can be returned while providing a method to retrieve other segments (or "pages").
This module provides design rules which attempt to strike a balance between enhanced predictability for clients and flexibility to suit different data collection types.

A distinction between two categories of collections is used throughout this module: static and dynamic.

## Static collections

<p class="note">This document deliberately does not define what static means.
It depends on the use case and situation that the API is used for whether it is considered static.
Static collections are typically stable or at least unlikely to change while a client is retrieving segments of the resources.

<aside class="example">
If a collection is updated once every 24 hours, it is possible that an update occurs in between two pagination requests from a client.
However, the chance is low enough that the collection can still be considered as static.
</aside>

Page-number pagination would suffice for these collections.
If no mutation occurred between retrieving pages, sequential pages will have no gaps or overlap, e.g. if item _n_ is the last of a page, item _n+1_ will be the first item on the next page.

## Dynamic collections

Dynamic collections are collections that are not considered static.
While a client jumps from one page to the next, an item may have been inserted or removed in the previous pages, causing a shift that results in an overlap or a gap, respectively.
At the cost of complexity, cursor pagination is more robust by providing a pointer to a listed item for page boundaries which remain consistent even if the collection shifts.

## Pagination formats

In order to support both collection categories, this module allows two pagination formats: page-number pagination (using `page` and `pageSize`) and cursor pagination (using `cursor` and `limit`).

### Page-number pagination

When using page-number pagination for a collection C of size N, a segmented subset of C MUST be retrieved including the items `(page - 1) * pageSize` (start, inclusive) up to `page * pageSize` (end, exclusive).

<code>page</code> MUST be 1-based and the items in the collection MUST be indexed 0-based.
If the start is larger than N-1, an empty subset MUST be returned.
Otherwise, if the end is larger than N, the items from start up to and including N-1 MUST be returned.

<aside class="example">
<p>Provided a collection C of size 26 (the Latin alphabet), the following table lists the appropriate subset of C that would be returned for a request with the query parameters set to the given values.

<table>
    <thead>
        <tr>
            <th><code>page</code></th>
            <th><code>pageSize</code></th>
            <th>Returned subset</th>
            <th>Subset size</th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td>1</td>
            <td>5</td>
            <td>[A, B, C, D, E]</td>
            <td>5</td>
        </tr>
        <tr>
            <td>2</td>
            <td>5</td>
            <td>[F, G, H, I, J]</td>
            <td>5</td>
        </tr>
        <tr>
            <td>6</td>
            <td>5</td>
            <td>[Z]</td>
            <td>1</td>
        </tr>
        <tr>
            <td>7</td>
            <td>5</td>
            <td>[]</td>
            <td>0</td>
        </tr>
        <tr>
            <td>1</td>
            <td>25</td>
            <td>[A, B, C, ..., Y]</td>
            <td>25</td>
        </tr>
        <tr>
            <td>1</td>
            <td>30</td>
            <td>[A, B, C, ..., Z]</td>
            <td>26</td>
        </tr>
        <tr>
            <td>2</td>
            <td>30</td>
            <td>[]</td>
            <td>0</td>
        </tr>
    </tbody>
</table>
</aside>
