import{_ as t,o,c as n,a2 as s}from"./chunks/framework.Bkl9zdtf.js";const m=JSON.parse('{"title":"@formivue-design/formivue-setters","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-setters"},"relativePath":"fr/guide/api/formivue-setters.md","filePath":"fr/guide/api/[pkg].md"}'),r={name:"fr/guide/api/formivue-setters.md"};function i(a,e,d,c,u,l){return o(),n("div",null,[...e[0]||(e[0]=[s(`<h1 id="formivue-design-formivue-setters" tabindex="-1">@formivue-design/formivue-setters <a class="header-anchor" href="#formivue-design-formivue-setters" aria-label="Permalink to &quot;@formivue-design/formivue-setters&quot;">​</a></h1><p>Fournir au panneau de réglages des éditeurs spécialisés par propriété.</p><h2 id="usage-1" tabindex="-1">Choisir un éditeur de propriété <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Choisir un éditeur de propriété {#usage-1}&quot;">​</a></h2><p><code>DataSourceSetter</code> reçoit les choix dans <code>value</code> et transmet la nouvelle liste à <code>onChange</code>. Gardez une valeur stable pour chaque option et modifiez le libellé pour la présentation. Renommer la valeur peut rendre les réponses déjà enregistrées introuvables. Pour une liste traduite, conservez aussi les métadonnées des options.</p><p><code>ValidatorSetter</code> modifie la définition du validateur. Pour vérifier le résultat, exportez le champ, provoquez une erreur avec une valeur invalide puis saisissez une valeur correcte. La disparition du message confirme que le déclencheur et le retour du validateur sont bien reliés au contrôle.</p><h2 id="usage-2" tabindex="-1">Modifier une réaction existante <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Modifier une réaction existante {#usage-2}&quot;">​</a></h2><p><code>ReactionsSetter</code> reçoit la définition existante. Utilisez <code>inspectReactionCompatibility</code> avant une conversion vers l’éditeur visuel. Si une construction n’y est pas représentable, gardez sa version source. Avec <code>createReactionSession</code>, distinguez un brouillon encore incomplet de la dernière séquence valide et testez la branche opposée avant d’appliquer.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Enregistrez l’éditeur de validation dans le panneau de propriétés. Le schéma de réglages peut alors référencer ValidatorSetter comme composant. L’éditeur reçoit la définition courante dans <code>value</code> et appelle <code>onChange</code> avec les nouvelles règles de validation.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { h } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { SettingsForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/vue-settings-form&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ValidatorSetter } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-setters&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> components</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { ValidatorSetter }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> ValidationPanel</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> h</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(SettingsForm, { components })</span></span></code></pre></div><p><a href="./vue-settings-form.html"><code>@formivue-design/vue-settings-form</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-formivue-setters-1" tabindex="-1"><code>@formivue-design/formivue-setters</code> <a class="header-anchor" href="#formivue-design-formivue-setters-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters\`&quot;">​</a></h2><details class="api-symbol"><summary><code>DataSourceSetter</code> · Composant Vue</summary><p><a href="#usage-1">Choisir un éditeur de propriété</a></p><pre><code>props {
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
}</code></pre></details><details class="api-symbol"><summary><code>inspectReactionCompatibility</code> · Fonction</summary><p><a href="#usage-2">Modifier une réaction existante</a></p><pre><code>inspectReactionCompatibility(value)

Paramètres
  value: unknown

Retour
ReactionCompatibility</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-compatibility.spec.ts#L17">Extrait du test</a></strong><pre><code>inspectReactionCompatibility({ dependencies: [{ source: &#39;price&#39; }] })</code></pre></details><details class="api-symbol"><summary><code>ReactionEditorKey</code> · Export</summary><pre><code>ReactionEditorKey: InjectionKey&lt;Component&gt;</code></pre></details><details class="api-symbol"><summary><code>ReactionExpressionKey</code> · Export</summary><pre><code>ReactionExpressionKey: InjectionKey&lt;Component&gt;</code></pre></details><details class="api-symbol"><summary><code>ReactionsSetter</code> · Composant Vue</summary><p><a href="#usage-2">Modifier une réaction existante</a></p><pre><code>props {
  value?: ReactionInput;
  onChange?: (value: IReaction) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>ValidatorSetter</code> · Composant Vue</summary><p><a href="#usage-1">Choisir un éditeur de propriété</a></p><pre><code>props {
  value?: any;
  onChange?: (value: any) =&gt; void;
}</code></pre></details><h2 id="formivue-design-formivue-setters-reaction-editor" tabindex="-1"><code>@formivue-design/formivue-setters/reaction-editor</code> <a class="header-anchor" href="#formivue-design-formivue-setters-reaction-editor" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/reaction-editor\`&quot;">​</a></h2><details class="api-symbol"><summary><code>DesignerReactionEditor</code> · Composant Vue</summary><pre><code>props {
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  target: TreeNode
  locale?: string
  writers?: readonly import(&quot;@formivue/json-schema&quot;).ReactionWriter[]
  published?: readonly VariableSource[]
  connectors?: readonly ReactionConnectorChoice[]
}
Événements &quot;close&quot;[]</code></pre></details><details class="api-symbol"><summary><code>fieldContext</code> · Fonction</summary><pre><code>fieldContext(target, locale?)

Paramètres
  target: TreeNode
  locale?: string

Retour
ReactionContext</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L217">Extrait du test</a></strong><pre><code>const catalog = fieldContext(total)</code></pre></details><details class="api-symbol"><summary><code>ReactionEditor</code> · Composant Vue</summary><pre><code>props {
  embedded?: boolean
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  remote?: boolean
  initial?: ReactionDocument
  context: ReactionContext
}
Événements {
  confirm: (document: ReactionDocument) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>ReactionReplay</code> · Composant Vue</summary><pre><code>props {
  fields: ReactionField[]
  writers?: readonly ReactionWriter[]
  locale?: string
  initial?: Record&lt;string, unknown&gt;
}</code></pre></details><details class="api-symbol"><summary><code>ReactionSequenceEditor</code> · Composant Vue</summary><pre><code>props {
  initial?: ReactionEntry[]
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  owner?: TreeNode
  writers?: readonly import(&quot;@formivue/json-schema&quot;).ReactionWriter[]
  projectConnectors?: readonly ReactionConnectorChoice[]
  connectors?: readonly ReactionConnectorChoice[]
  context: ReactionContext
}
Événements {
  confirm: (entries: ReactionEntry[]) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>reactionTemplate</code> · Fonction</summary><pre><code>reactionTemplate(kind, source?)

Paramètres
  kind: Template
  source?: VariableSource

Retour
ReactionDocument</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-editor.spec.ts#L97">Extrait du test</a></strong><pre><code>const initial = reactionTemplate(&#39;visibility&#39;, context.sources[0])</code></pre></details><details class="api-symbol"><summary><code>replayFields</code> · Fonction</summary><pre><code>replayFields(root, connectors?, draft?)

Paramètres
  root: TreeNode
  connectors?: ReactionField[&#39;connectors&#39;]
  draft?: {
  node: TreeNode;
  document: DeclarativeReactions;
}

Retour
ReactionField[]</code></pre></details><h2 id="formivue-design-formivue-setters-reaction-editor-css" tabindex="-1"><code>@formivue-design/formivue-setters/reaction-editor.css</code> <a class="header-anchor" href="#formivue-design-formivue-setters-reaction-editor-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/reaction-editor.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-setters/reaction-editor.css&quot;</code></p><h2 id="formivue-design-formivue-setters-reaction-structure" tabindex="-1"><code>@formivue-design/formivue-setters/reaction-structure</code> <a class="header-anchor" href="#formivue-design-formivue-setters-reaction-structure" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/reaction-structure\`&quot;">​</a></h2><details class="api-symbol"><summary><code>actionSeed</code> · Fonction</summary><pre><code>actionSeed(input)

Paramètres
  input: ReactionAction

Retour
Seed</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L236">Extrait du test</a></strong><pre><code>actionSeed({ property: &#39;visible&#39;, value: literal(false) })</code></pre></details><details class="api-symbol"><summary><code>actionTypes</code> · Export</summary><pre><code>actionTypes: Readonly&lt;{
  readonly visible: &quot;boolean&quot;;
  readonly hidden: &quot;boolean&quot;;
  readonly required: &quot;boolean&quot;;
  readonly title: &quot;string&quot;;
  readonly description: &quot;string&quot;;
  readonly display: &quot;string&quot;;
  readonly pattern: &quot;string&quot;;
  readonly value: &quot;unknown&quot;;
  readonly initialValue: &quot;unknown&quot;;
}&gt;</code></pre></details><details class="api-symbol"><summary><code>branchSeed</code> · Fonction</summary><pre><code>branchSeed(name, actions?)

Paramètres
  name: &#39;fulfill&#39; | &#39;otherwise&#39;
  actions?: ReactionAction[]

Retour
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
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L214">Extrait du test</a></strong><pre><code>const condition = conditionSeed(literal(false)),
    alternate = branchSeed(&#39;otherwise&#39;)</code></pre></details><details class="api-symbol"><summary><code>conditionSeed</code> · Fonction</summary><pre><code>conditionSeed(expression)

Paramètres
  expression: Expression

Retour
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
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L213">Extrait du test</a></strong><pre><code>const condition = conditionSeed(literal(false)),
    alternate = branchSeed(&#39;otherwise&#39;)</code></pre></details><details class="api-symbol"><summary><code>createReactionSession</code> · Fonction</summary><p><a href="#usage-2">Modifier une réaction existante</a></p><pre><code>createReactionSession(document, context, options?)

Paramètres
  document: ReactionDocument
  context: ReactionContext
  options?: {
  readOnly?: boolean;
}

Retour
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
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L65">Extrait du test</a></strong><pre><code>const session = createReactionSession(reaction, context)</code></pre></details><details class="api-symbol"><summary><code>reactionSession.dispatch</code> · Méthode</summary><p>Applique une commande au brouillon actif. Vérifiez les diagnostics avant publication.</p><pre><code>reactionSession.dispatch(input)

Paramètres
  input: import(&quot;@formivue-design/structure-editor&quot;).StructureCommand&lt;ReactionNodeValue&gt;

Retour
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSession.dispatch(editCommand)</code></pre></details><details class="api-symbol"><summary><code>reactionSession.replace</code> · Méthode</summary><p>Remplace toute la structure éditée en une opération après analyse de la source.</p><pre><code>reactionSession.replace(next)

Paramètres
  next: ReactionDocument

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSession.replace(editedDocument)</code></pre></details><details class="api-symbol"><summary><code>reactionSession.refresh</code> · Méthode</summary><p>Synchronise l’éditeur avec sa source après un changement externe.</p><pre><code>reactionSession.refresh()

Paramètres
  Aucun

Retour
{
    status: &quot;rejected&quot;;
    reason: string;
  } | {
    status: &quot;valid&quot; | &quot;draft&quot;;
    id: string;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSession.refresh()</code></pre></details><details class="api-symbol"><summary><code>reactionSession.discard</code> · Méthode</summary><p>Abandonne les changements en attente pour revenir à l’état source.</p><pre><code>reactionSession.discard()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>reactionSession.discard()</code></pre></details><details class="api-symbol"><summary><code>dependencySeed</code> · Fonction</summary><pre><code>dependencySeed(input)

Paramètres
  input: ReactionDependency

Retour
Seed</code></pre></details><details class="api-symbol"><summary><code>item</code> · Fonction</summary><pre><code>item(index)

Paramètres
  index: number

Retour
{
  kind: &quot;item&quot;;
  index: number;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L111">Extrait du test</a></strong><pre><code>item(1)</code></pre></details><details class="api-symbol"><summary><code>planReactionEvent</code> · Fonction</summary><pre><code>planReactionEvent(entries, event, context, read)

Paramètres
  entries: readonly ReactionEntry[]
  event: ReactionEffect | &#39;observe&#39;
  context: ReactionContext
  read: (source: Reference, property: string) =&gt; unknown

Retour
{
  request?: import(&quot;@formivue/json-schema&quot;).ReactionRequest;
  index: number;
  target: Reference;
  branch: &quot;fulfill&quot; | &quot;otherwise&quot;;
  actions: import(&quot;@formivue/json-schema&quot;).ReactionAction[];
}[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L292">Extrait du test</a></strong><pre><code>planReactionEvent(json(), &#39;observe&#39;, context, () =&gt; 100)</code></pre></details><details class="api-symbol"><summary><code>reactionAdapter</code> · Export</summary><pre><code>reactionAdapter: StructureAdapter&lt;ReactionDocument, ReactionContext, ReactionDetails&gt;</code></pre></details><details class="api-symbol"><summary><code>reactionContext</code> · Fonction</summary><pre><code>reactionContext(context, target?)

Paramètres
  context: ReactionContext
  target?: Reference

Retour
ReactionContext | undefined</code></pre></details><details class="api-symbol"><summary><code>reactionEffects</code> · Export</summary><pre><code>reactionEffects: readonly [&quot;onFieldInit&quot;, &quot;onFieldMount&quot;, &quot;onFieldUnmount&quot;, &quot;onFieldValueChange&quot;, &quot;onFieldInputValueChange&quot;, &quot;onFieldInitialValueChange&quot;, &quot;onFieldValidateStart&quot;, &quot;onFieldValidateEnd&quot;, &quot;onFieldValidateFailed&quot;, &quot;onFieldValidateSuccess&quot;]</code></pre></details><details class="api-symbol"><summary><code>reactionSessionAdapter</code> · Export</summary><pre><code>reactionSessionAdapter: StructureSessionAdapter&lt;ReactionDocument, ReactionNodeValue, ReactionContext, ReactionDetails&gt;</code></pre></details><details class="api-symbol"><summary><code>reactionSources</code> · Fonction</summary><pre><code>reactionSources(dependencies, context)

Paramètres
  dependencies: readonly ReactionDependency[]
  context: ReactionContext

Retour
VariableSource[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-structure.spec.ts#L326">Extrait du test</a></strong><pre><code>reactionSources(reaction.dependencies, host)</code></pre></details><details class="api-symbol"><summary><code>reactionTargets</code> · Fonction</summary><pre><code>reactionTargets({ targets })

Paramètres
  { targets }: ReactionContext

Retour
VariableSource[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L234">Extrait du test</a></strong><pre><code>reactionTargets({ sources, targets: sources })</code></pre></details><details class="api-symbol"><summary><code>reactionTriggers</code> · Fonction</summary><pre><code>reactionTriggers({ target, effects, mode })

Paramètres
  { target, effects, mode }: Pick&lt;ReactionEntry, &#39;target&#39; | &#39;effects&#39; | &#39;mode&#39;&gt;

Retour
readonly (ReactionEffect | &#39;observe&#39;)[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reaction-sequence.spec.ts#L26">Extrait du test</a></strong><pre><code>reactionTriggers({})</code></pre></details><h2 id="formivue-design-formivue-setters-expressions" tabindex="-1"><code>@formivue-design/formivue-setters/expressions</code> <a class="header-anchor" href="#formivue-design-formivue-setters-expressions" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/expressions\`&quot;">​</a></h2><details class="api-symbol"><summary><code>ExpressionBuilder</code> · Composant Vue</summary><pre><code>props {
  loadMonaco?: import(&quot;@formivue-design/structure-editor/vue&quot;).LoadMonaco
  modelValue: Expression
  sources?: readonly VariableSource[]
  expectedType?: ExpressionType
  read?: ExpressionReader
  locale?: string
}
Événements {
  &#39;source-invalid&#39;: (invalid: boolean) =&gt; boolean;
  &#39;update:modelValue&#39;: (value: Expression) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>previewExpression</code> · Fonction</summary><pre><code>previewExpression(input, sources, read?, expectedType?)

Paramètres
  input: unknown
  sources: readonly VariableSource[]
  read?: ExpressionReader
  expectedType?: ExpressionType

Retour
Preview</code></pre></details><details class="api-symbol"><summary><code>ReactionExpressionDraft</code> · Composant Vue</summary><pre><code>props {
  property: string
  type?: string
  locale?: string
  sources?: VariableSource[]
}</code></pre></details><h2 id="formivue-design-formivue-setters-expressions-css" tabindex="-1"><code>@formivue-design/formivue-setters/expressions.css</code> <a class="header-anchor" href="#formivue-design-formivue-setters-expressions-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-setters/expressions.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-setters/expressions.css&quot;</code></p>`,55)])])}const g=t(r,[["render",i]]);export{m as __pageData,g as default};
