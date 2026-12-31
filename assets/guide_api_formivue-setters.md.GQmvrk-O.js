import{_ as t,o,c as n,a2 as s}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/formivue-setters","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-setters"},"relativePath":"guide/api/formivue-setters.md","filePath":"guide/api/[pkg].md"}'),r={name:"guide/api/formivue-setters.md"};function i(a,e,c,d,u,l){return o(),n("div",null,[...e[0]||(e[0]=[s(`<h1 id="formivue-design-formivue-setters" tabindex="-1">@formivue-design/formivue-setters <a class="header-anchor" href="#formivue-design-formivue-setters" aria-label="Permalink to &quot;@formivue-design/formivue-setters&quot;">​</a></h1><p>Supply specialized property editors to the settings form.</p><h2 id="usage-1" tabindex="-1">Choose a property editor <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choose a property editor {#usage-1}&quot;">​</a></h2><p><code>DataSourceSetter</code> receives choices through <code>value</code> and passes the new list to <code>onChange</code>. Keep each option’s value stable and edit its display label. Renaming a value can make existing responses unresolvable. Preserve option metadata for translated lists.</p><p><code>ValidatorSetter</code> edits the validator definition. To verify the result, export the field, trigger an error with an invalid value and then enter a valid value. Clearing the message confirms that the validator trigger and result are wired to the control.</p><h2 id="usage-2" tabindex="-1">Edit an existing reaction <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Edit an existing reaction {#usage-2}&quot;">​</a></h2><p><code>ReactionsSetter</code> receives the existing definition. Use <code>inspectReactionCompatibility</code> before converting to the visual editor. Preserve the source when a construct cannot be represented there. With <code>createReactionSession</code>, distinguish an incomplete draft from the last valid sequence and test the opposite branch before applying.</p><h2 id="integration-example" tabindex="-1">Integration example <a class="header-anchor" href="#integration-example" aria-label="Permalink to &quot;Integration example&quot;">​</a></h2><p>Register the validator editor with the properties panel. The settings schema can now reference ValidatorSetter as its component. The setter takes the current definition in <code>value</code> and calls <code>onChange</code> with the updated validation rules.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { SettingsForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/vue-settings-form&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ValidatorSetter } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-setters&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> components</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ValidatorSetter }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ValidationPanel</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SettingsForm, { components })</span></span></code></pre></div><p><a href="./vue-settings-form.html"><code>@formivue-design/vue-settings-form</code></a> · <a href="./../packages.html">All packages</a></p><p>Expand a function or method to see its parameters and return value. <code>?</code> marks an optional argument. Examples assume initialized objects. For methods returned by a factory or composable, the receiver stands for its result. Variables such as node, container and controller refer to an existing model, DOM element and AbortController.</p><h2 id="formivue-design-formivue-setters-1" tabindex="-1"><code>@formivue-design/formivue-setters</code> <a class="header-anchor" href="#formivue-design-formivue-setters-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters\`&quot;">​</a></h2><details class="api-symbol"><summary><code>DataSourceSetter</code> · Vue component</summary><p><a href="#usage-1">Choose a property editor</a></p><pre><code>props {
  translationOptions?: () =&gt; TranslationEditorOptions;
  className?: string;
  style?: CSSProperties;
  onChange: (dataSource: IDataSourceItem[]) =&gt; void;
  value: IDataSourceItem[];
  allowTree?: boolean;
  allowExtendOption?: boolean;
  defaultOptionValue?: {
    label: string;
    value: any;
  }[];
  effects?: (form: Form&lt;any&gt;) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>inspectReactionCompatibility</code> · Function</summary><p><a href="#usage-2">Edit an existing reaction</a></p><pre><code>inspectReactionCompatibility(value)

Parameters
  value: unknown

Returns
ReactionCompatibility</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-compatibility.spec.ts#L17">Test excerpt</a></strong><pre><code>inspectReactionCompatibility({ dependencies: [{ source: &#39;price&#39; }] })</code></pre></details><details class="api-symbol"><summary><code>ReactionEditorKey</code> · Export</summary><pre><code>ReactionEditorKey: InjectionKey&lt;Component&gt;</code></pre></details><details class="api-symbol"><summary><code>ReactionExpressionKey</code> · Export</summary><pre><code>ReactionExpressionKey: InjectionKey&lt;Component&gt;</code></pre></details><details class="api-symbol"><summary><code>ReactionsSetter</code> · Vue component</summary><p><a href="#usage-2">Edit an existing reaction</a></p><pre><code>props {
  value?: ReactionInput;
  onChange?: (value: IReaction) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>ValidatorSetter</code> · Vue component</summary><p><a href="#usage-1">Choose a property editor</a></p><pre><code>props {
  value?: any;
  onChange?: (value: any) =&gt; void;
}</code></pre></details><h2 id="formivue-design-formivue-setters-reaction-editor" tabindex="-1"><code>@formivue-design/formivue-setters/reaction-editor</code> <a class="header-anchor" href="#formivue-design-formivue-setters-reaction-editor" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/reaction-editor\`&quot;">​</a></h2><details class="api-symbol"><summary><code>DesignerReactionEditor</code> · Vue component</summary><pre><code>props {
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  target: TreeNode
  locale?: string
  writers?: readonly import(&quot;@formivue/json-schema&quot;).ReactionWriter[]
  published?: readonly VariableSource[]
  connectors?: readonly ReactionConnectorChoice[]
}
Events &quot;close&quot;[]</code></pre></details><details class="api-symbol"><summary><code>fieldContext</code> · Function</summary><pre><code>fieldContext(target, locale?)

Parameters
  target: TreeNode
  locale?: string

Returns
ReactionContext</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L217">Test excerpt</a></strong><pre><code>const catalog = fieldContext(total)</code></pre></details><details class="api-symbol"><summary><code>ReactionEditor</code> · Vue component</summary><pre><code>props {
  embedded?: boolean
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  remote?: boolean
  initial?: ReactionDocument
  context: ReactionContext
}
Events {
  confirm: (document: ReactionDocument) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>ReactionReplay</code> · Vue component</summary><pre><code>props {
  fields: ReactionField[]
  writers?: readonly ReactionWriter[]
  locale?: string
  initial?: Record&lt;string, unknown&gt;
}</code></pre></details><details class="api-symbol"><summary><code>ReactionSequenceEditor</code> · Vue component</summary><pre><code>props {
  initial?: ReactionEntry[]
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  owner?: TreeNode
  writers?: readonly import(&quot;@formivue/json-schema&quot;).ReactionWriter[]
  projectConnectors?: readonly ReactionConnectorChoice[]
  connectors?: readonly ReactionConnectorChoice[]
  context: ReactionContext
}
Events {
  confirm: (entries: ReactionEntry[]) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>reactionTemplate</code> · Function</summary><pre><code>reactionTemplate(kind, source?)

Parameters
  kind: Template
  source?: VariableSource

Returns
ReactionDocument</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L97">Test excerpt</a></strong><pre><code>const initial = reactionTemplate(&#39;visibility&#39;, context.sources[0])</code></pre></details><details class="api-symbol"><summary><code>replayFields</code> · Function</summary><pre><code>replayFields(root, connectors?, draft?)

Parameters
  root: TreeNode
  connectors?: ReactionField[&#39;connectors&#39;]
  draft?: {
  node: TreeNode;
  document: DeclarativeReactions;
}

Returns
ReactionField[]</code></pre></details><h2 id="formivue-design-formivue-setters-reaction-editor-css" tabindex="-1"><code>@formivue-design/formivue-setters/reaction-editor.css</code> <a class="header-anchor" href="#formivue-design-formivue-setters-reaction-editor-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/reaction-editor.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-setters/reaction-editor.css&quot;</code></p><h2 id="formivue-design-formivue-setters-reaction-structure" tabindex="-1"><code>@formivue-design/formivue-setters/reaction-structure</code> <a class="header-anchor" href="#formivue-design-formivue-setters-reaction-structure" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/reaction-structure\`&quot;">​</a></h2><details class="api-symbol"><summary><code>actionSeed</code> · Function</summary><pre><code>actionSeed(input)

Parameters
  input: ReactionAction

Returns
Seed</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L236">Test excerpt</a></strong><pre><code>actionSeed({ property: &#39;visible&#39;, value: literal(false) })</code></pre></details><details class="api-symbol"><summary><code>actionTypes</code> · Export</summary><pre><code>actionTypes: Readonly&lt;{
  readonly visible: &quot;boolean&quot;;
  readonly hidden: &quot;boolean&quot;;
  readonly required: &quot;boolean&quot;;
  readonly title: &quot;string&quot;;
  readonly description: &quot;string&quot;;
  readonly display: &quot;string&quot;;
  readonly pattern: &quot;string&quot;;
  readonly value: &quot;unknown&quot;;
  readonly initialValue: &quot;unknown&quot;;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>branchSeed</code> · Function</summary><pre><code>branchSeed(name, actions?)

Parameters
  name: &#39;fulfill&#39; | &#39;otherwise&#39;
  actions?: ReactionAction[]

Returns
{
  slot: {
    kind: &quot;fixed&quot;;
    name: string;
    optional: boolean;
  };
  value: {
    kind: &quot;branch&quot;;
  };
  children: {
    slot: {
      kind: &quot;item&quot;;
      index: number;
    };
    value: ReactionNodeValue;
    children?: readonly (StructureSeed&lt;ReactionNodeValue&gt; &amp; {
      readonly slot: {
        readonly kind: &quot;property&quot;;
        readonly name: string;
        readonly collection?: string;
      } | {
        readonly kind: &quot;item&quot;;
        readonly index: number;
        readonly collection?: string;
      } | {
        readonly kind: &quot;fixed&quot;;
        readonly name: string;
        readonly optional?: boolean;
      };
    })[];
  }[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L214">Test excerpt</a></strong><pre><code>const condition = conditionSeed(literal(false)),
    alternate = branchSeed(&#39;otherwise&#39;)</code></pre></details><details class="api-symbol"><summary><code>conditionSeed</code> · Function</summary><pre><code>conditionSeed(expression)

Parameters
  expression: Expression

Returns
{
  slot: {
    kind: &quot;fixed&quot;;
    name: string;
    optional: boolean;
  };
  value: {
    kind: &quot;condition&quot;;
    expression: Expression;
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L213">Test excerpt</a></strong><pre><code>const condition = conditionSeed(literal(false)),
    alternate = branchSeed(&#39;otherwise&#39;)</code></pre></details><details class="api-symbol"><summary><code>createReactionSession</code> · Function</summary><p><a href="#usage-2">Edit an existing reaction</a></p><pre><code>createReactionSession(document, context, options?)

Parameters
  document: ReactionDocument
  context: ReactionContext
  options?: {
  readOnly?: boolean;
}

Returns
{
  readonly root: StructureNode&lt;ReactionDetails&gt;;
  readonly draft: import(&quot;@formivue-design/structure-editor&quot;).StructureDraft&lt;ReactionNodeValue&gt;;
  readonly document: ReactionDocument;
  readonly valid: boolean;
  dispatch: (input: import(&quot;@formivue-design/structure-editor&quot;).StructureCommand&lt;ReactionNodeValue&gt;) =&gt; {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
  replace(next: ReactionDocument): void;
  refresh(): {
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  };
  discard(): void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L65">Test excerpt</a></strong><pre><code>const session = createReactionSession(reaction, context)</code></pre></details><details class="api-symbol"><summary><code>reactionSession.dispatch</code> · Method</summary><p>Apply an editor command to the active draft. Check diagnostics before publishing.</p><pre><code>reactionSession.dispatch(input)

Parameters
  input: import(&quot;@formivue-design/structure-editor&quot;).StructureCommand&lt;ReactionNodeValue&gt;

Returns
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong>Example call</strong><pre><code>reactionSession.dispatch(editCommand)</code></pre></details><details class="api-symbol"><summary><code>reactionSession.replace</code> · Method</summary><p>Replace the entire edited structure in one operation after parsing the source.</p><pre><code>reactionSession.replace(next)

Parameters
  next: ReactionDocument

Returns
void</code></pre><strong>Example call</strong><pre><code>reactionSession.replace(editedDocument)</code></pre></details><details class="api-symbol"><summary><code>reactionSession.refresh</code> · Method</summary><p>Synchronize the editor with its source after an external change.</p><pre><code>reactionSession.refresh()

Parameters
  None

Returns
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong>Example call</strong><pre><code>reactionSession.refresh()</code></pre></details><details class="api-symbol"><summary><code>reactionSession.discard</code> · Method</summary><p>Abandon pending edits and return to the source state.</p><pre><code>reactionSession.discard()

Parameters
  None

Returns
void</code></pre><strong>Example call</strong><pre><code>reactionSession.discard()</code></pre></details><details class="api-symbol"><summary><code>dependencySeed</code> · Function</summary><pre><code>dependencySeed(input)

Parameters
  input: ReactionDependency

Returns
Seed</code></pre></details><details class="api-symbol"><summary><code>item</code> · Function</summary><pre><code>item(index)

Parameters
  index: number

Returns
{
  kind: &quot;item&quot;;
  index: number;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L111">Test excerpt</a></strong><pre><code>item(1)</code></pre></details><details class="api-symbol"><summary><code>planReactionEvent</code> · Function</summary><pre><code>planReactionEvent(entries, event, context, read)

Parameters
  entries: readonly ReactionEntry[]
  event: ReactionEffect | &#39;observe&#39;
  context: ReactionContext
  read: (source: Reference, property: string) =&gt; unknown

Returns
{
  request?: import(&quot;@formivue/json-schema&quot;).ReactionRequest;
  index: number;
  target: Reference;
  branch: &quot;fulfill&quot; | &quot;otherwise&quot;;
  actions: import(&quot;@formivue/json-schema&quot;).ReactionAction[];
}[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L292">Test excerpt</a></strong><pre><code>planReactionEvent(json(), &#39;observe&#39;, context, () =&gt; 100)</code></pre></details><details class="api-symbol"><summary><code>reactionAdapter</code> · Export</summary><pre><code>reactionAdapter: StructureAdapter&lt;ReactionDocument, ReactionContext, ReactionDetails&gt;</code></pre></details><details class="api-symbol"><summary><code>reactionContext</code> · Function</summary><pre><code>reactionContext(context, target?)

Parameters
  context: ReactionContext
  target?: Reference

Returns
ReactionContext | undefined</code></pre></details><details class="api-symbol"><summary><code>reactionEffects</code> · Export</summary><pre><code>reactionEffects: readonly [&quot;onFieldInit&quot;, &quot;onFieldMount&quot;, &quot;onFieldUnmount&quot;, &quot;onFieldValueChange&quot;, &quot;onFieldInputValueChange&quot;, &quot;onFieldInitialValueChange&quot;, &quot;onFieldValidateStart&quot;, &quot;onFieldValidateEnd&quot;, &quot;onFieldValidateFailed&quot;, &quot;onFieldValidateSuccess&quot;]</code></pre></details><details class="api-symbol"><summary><code>reactionSessionAdapter</code> · Export</summary><pre><code>reactionSessionAdapter: StructureSessionAdapter&lt;ReactionDocument, ReactionNodeValue, ReactionContext, ReactionDetails&gt;</code></pre></details><details class="api-symbol"><summary><code>reactionSources</code> · Function</summary><pre><code>reactionSources(dependencies, context)

Parameters
  dependencies: readonly ReactionDependency[]
  context: ReactionContext

Returns
VariableSource[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L326">Test excerpt</a></strong><pre><code>reactionSources(reaction.dependencies, host)</code></pre></details><details class="api-symbol"><summary><code>reactionTargets</code> · Function</summary><pre><code>reactionTargets({ targets })

Parameters
  { targets }: ReactionContext

Returns
VariableSource[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L234">Test excerpt</a></strong><pre><code>reactionTargets({ sources, targets: sources })</code></pre></details><details class="api-symbol"><summary><code>reactionTriggers</code> · Function</summary><pre><code>reactionTriggers({ target, effects, mode })

Parameters
  { target, effects, mode }: Pick&lt;ReactionEntry, &#39;target&#39; | &#39;effects&#39; | &#39;mode&#39;&gt;

Returns
readonly (ReactionEffect | &#39;observe&#39;)[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L26">Test excerpt</a></strong><pre><code>reactionTriggers({})</code></pre></details><h2 id="formivue-design-formivue-setters-expressions" tabindex="-1"><code>@formivue-design/formivue-setters/expressions</code> <a class="header-anchor" href="#formivue-design-formivue-setters-expressions" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/expressions\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ExpressionBuilder</code> · Vue component</summary><pre><code>props {
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  modelValue: Expression
  sources?: readonly VariableSource[]
  expectedType?: ExpressionType
  read?: ExpressionReader
  locale?: string
}
Events {
  &#39;source-invalid&#39;: (invalid: boolean) =&gt; boolean;
  &#39;update:modelValue&#39;: (value: Expression) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>previewExpression</code> · Function</summary><pre><code>previewExpression(input, sources, read?, expectedType?)

Parameters
  input: unknown
  sources: readonly VariableSource[]
  read?: ExpressionReader
  expectedType?: ExpressionType

Returns
Preview</code></pre></details><details class="api-symbol"><summary><code>ReactionExpressionDraft</code> · Vue component</summary><pre><code>props {
  property: string
  type?: string
  locale?: string
  sources?: VariableSource[]
}</code></pre></details><h2 id="formivue-design-formivue-setters-expressions-css" tabindex="-1"><code>@formivue-design/formivue-setters/expressions.css</code> <a class="header-anchor" href="#formivue-design-formivue-setters-expressions-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/expressions.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-setters/expressions.css&quot;</code></p>`,55)])])}const g=t(r,[["render",i]]);export{m as __pageData,g as default};
