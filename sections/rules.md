# Design rules

## Summary

<div id="design-rule-summary"></div>

## Rules

<div class="rule" id="/pagination/format" data-type="technical">
    <p class="rulelab">Use standard pagination format</p>
    <dl>
        <dt>Statement</dt>
        <dd>
            <p>A paginated request MUST use one (and only one) pagination method from the following list:
            <ul>
                <li>Page-number pagination using query keys <code>page</code> and <code>pageSize</code>:
                    <ul>
                        <li><code>page</code>: requested page number (1-based)
                        <li><code>pageSize</code>: maximum number of items to return per page
                    </ul>
                </li>
                <li>Cursor pagination using query keys <code>cursor</code> and <code>limit</code>:
                    <ul>
                        <li><code>cursor</code>: opaque pointer to current position in dataset
                        <li><code>limit</code>: maximum number of items to return per page
                    </ul>
                </li>
            </ul>
            <p class="note">An endpoint MAY define additional aliases such as, but not limited to, <code>size</code> or <code>offset</code> for backwards compatibility.
            <p class="note">Following <code><a href="https://gitdocumentatie.logius.nl/publicatie/api/adr/#/core/http-methods">/core/http-methods</a></code>, a paginated request can only be a GET request. QUERY will be considered when it is added to the core [[[ADR]]].
        </dd>
        <dt>Rationale</dt>
        <dd>
            <p>The defined formats cover the main usage patterns of pagination with the most commonly used names for query keys.
        </dd>
        <dt>How to test</dt>
        <dd>
            Verify that, if an endpoint supports pagination, it uses either page-number pagination or cursor pagination with the corresponding query parameters.
        </dd>
    </dl>
</div>

<div class="rule" id="/pagination/limits" data-type="technical">
    <p class="rulelab">Document and enforce page size limits</p>
    <dl>
        <dt>Statement</dt>
        <dd>
            <p>The OpenAPI definition document MUST include a default value for the returned page size (<code>pageSize</code> or <code>limit</code>) through the query parameter's <code>schema</code>, with <code>integer</code> as <code>type</code> and a <code>default</code> key.
            <p>The query parameters <code>page</code>, <code>pageSize</code>, and <code>limit</code> MUST have a <code>schema</code> with <code>minimum</code> set to <code>1</code>.
            <p>The <code>schema</code> SHOULD also include a <code>maximum</code> value. A requested value larger than the maximum MUST result in HTTP status code <code>400</code> (Bad Request).
            <aside class="example" title="Page size limits in OAS">
      <pre class="json">{
  "name": "pageSize",
  "in": "query",
  "schema": {
    "type": "integer",
    "default": 20,
    "minimum": 1,
    "maximum": 100
  }
}</pre>
   </aside>
        </dd>
        <dt>Rationale</dt>
        <dd>
            <p>By documenting a default, the client can rely on that limit without having to request one or infer it from the presence of a link to another page.
            <p>By documenting a maximum, the client can avoid sending an unreasonable request.
        </dd>
        <dt>How to test</dt>
        <dd>
            <p>Check all query parameters with the names <code>page</code>, <code>pageSize</code>, and <code>limit</code> that:
            <ul>
                <li>they have a <code>"schema"</code> with a <code>"default"</code> set and <code>"type"</code> set to <code>"integer"</code>.
                <li>they have a <code>"maximum"</code> is set, or it is documented why that's not the case.
            </ul>
        </dd>
    </dl>
</div>

<div class="rule" id="/pagination/links" data-type="technical">
    <p class="rulelab">Use a <code>Link</code> header for navigation</p>
    <dl>
        <dt>Statement</dt>
        <dd>
            <p>A paginated response MUST include an HTTP <code>Link</code> header [[RFC8288]] for navigation to other result segments according to the following list:
            <ul>
                <li>Page-number pagination MUST use link relation types <code>first</code>, <code>prev</code>, and <code>next</code>, and MAY use <code>last</code>.
                <li>Cursor pagination MUST use link relation type <code>next</code> and MAY use <code>prev</code>.
            </ul>
            <p>A link relation that has no result (e.g. <code>prev</code> on the first page) MUST be omitted.
            <p class="note">The link relation types are part of the <a href="https://www.iana.org/assignments/link-relations/link-relations.xhtml">Link Relations registry</a> maintained by IANA.
            <p>A URI in a <a href="https://httpwg.org/specs/rfc8288.html#link-target">link target</a> MUST be an absolute URL and MUST preserve all query parameters of the pagination request except for position-defining query parameters, e.g. <code>page</code> and <code>cursor</code>.
            <p>A paginated response MAY include navigation links in the body in addition to the header.
        </dd>
        <dt>Rationale</dt>
        <dd>
            <p>A <code>Link</code> header provides clients with a convenient and consistent method of navigation.
            <p>The link relation type <code>last</code> is optional, as determining it requires counting the collection, which can be a costly endeavour.
            <p>Dynamic collections, like feeds, can experience mutations at the head. These can cause inconsistency with page alignment when reached with <code>prev</code>. Therefore, the backwards link is merely optional for cursor pagination.
            <p>An absent link relation allows the client to recognise the limits of the collection, without having to resolve a value without a target.
            <p>In addition to pagination query parameters, other query parameters can be present such as to filter the collection.
            Therefore, all links MUST resolve to segments of the same collection as if the pagination query parameters would not be present.
        </dd>
        <dt>How to test</dt>
        <dd>
            <p>Verify that, if an endpoint supports pagination:
            <ul>
                <li>a <code>200</code> response includes a <code>Link</code> header in the <code>"headers"</code> field.
                <li>link targets (if present) <code>first</code>, <code>prev</code>, <code>next</code> and <code>last</code> in the <code>Link</code> header:
                    <ul>
                        <li>are absolute URLs
                        <li>preserve all query parameters and other parts of the URL of the pagination request, except for position-defining query parameters, e.g. <code>page</code> and <code>cursor</code>.
                    </ul>
            </ul>
        </dd>
    </dl>
</div>

<div class="rule" id="/pagination/sorting" data-type="functional">
    <p class="rulelab">Use deterministic ordering in paginated responses</p>
    <dl>
        <dt>Statement</dt>
        <dd>
            <p>Items in a paginated response MUST use deterministic ordering. The order must be a total order, also in the absence of a requested sort order.
            <p>When the sort keys do not uniquely identify an item, a unique attribute (such as the identifier) MUST be used as the final sort key.
        </dd>
        <dt>Rationale</dt>
        <dd>
            <p>If the order can change beyond the influence of the client, items are likely to be missed or appear multiple times while traversing pages.
        </dd>
    </dl>
</div>
