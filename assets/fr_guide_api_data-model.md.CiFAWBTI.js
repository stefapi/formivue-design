import{_ as n,o as t,c as o,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const p=JSON.parse('{"title":"@formivue-design/data-model","description":"","frontmatter":{},"headers":[],"params":{"pkg":"data-model"},"relativePath":"fr/guide/api/data-model.md","filePath":"fr/guide/api/[pkg].md"}'),r={name:"fr/guide/api/data-model.md"};function s(i,e,u,m,c,d){return t(),o("div",null,[...e[0]||(e[0]=[a(`<h1 id="formivue-design-data-model" tabindex="-1">@formivue-design/data-model <a class="header-anchor" href="#formivue-design-data-model" aria-label="Permalink to &quot;@formivue-design/data-model&quot;">​</a></h1><p>Gérer les variantes avec <code>useDocumentProject</code> et sauvegarder le projet avec <code>stringifyDocumentProject</code>.</p><h2 id="usage-1" tabindex="-1">Brouillon, aperçu et archive <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Brouillon, aperçu et archive {#usage-1}&quot;">​</a></h2><p><code>useDocumentProject</code> distingue le modèle sélectionné, le texte en cours d’édition et les documents appliqués. <code>useDocumentProject.choose</code> change la sélection. <code>useDocumentProject.edit</code> conserve le texte modifié, même pendant une saisie JSON incomplète. Appliquez le brouillon pour rendre la nouvelle définition utilisable, ou rétablissez-le avec <code>useDocumentProject.resetDraft</code>.</p><p><code>useDocumentPreview.apply</code> compare la définition active aux documents reçus. Quand seule la donnée change, la session courante reçoit <code>replaceData</code> et peut signaler des conflits. Si la définition change, l’aperçu construit une autre session. Évitez donc de conserver une référence permanente à l’ancien formulaire dans un panneau voisin.</p><p><code>useDocumentPreview.applyTranslations</code> réutilise les données exportées par la session courante pour appliquer les traductions. Si une valeur est encore invalide, corrigez-la avant de remplacer l’aperçu. <code>useDocumentPreview.clear</code> libère la session active quand le panneau se ferme.</p><h2 id="usage-2" tabindex="-1">Reprendre un projet <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Reprendre un projet {#usage-2}&quot;">​</a></h2><p><code>stringifyDocumentProject</code> reçoit le canevas et l’état d’édition. Utilisez <code>parseDocumentProject</code> pour vérifier le format et la version avant de remplacer un projet ouvert. Si le projet contient des extensions métier, fournissez leurs validateurs. Pour un simple écran de saisie, livrez la variante exportée sans transporter les brouillons.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Rouvrez une archive et extrayez le schéma du canevas. Conservez l’état d’origine pour sauvegarder le projet complet. <code>parseDocumentProject</code> attend le texte de l’archive et renvoie une archive validée. <code>stringifyDocumentProject</code> reçoit séparément le canevas et l’état d’édition.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parseDocumentProject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  stringifyDocumentProject,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/data-model&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { transformToSchema } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> function</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> reopen</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">json</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">:</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> string</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) {</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">canvas</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">state</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseDocumentProject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(json)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  return</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    preview: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">transformToSchema</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(canvas),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">    project: </span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringifyDocumentProject</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(canvas, state),</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  }</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-data-model-1" tabindex="-1"><code>@formivue-design/data-model</code> <a class="header-anchor" href="#formivue-design-data-model-1" aria-label="Permalink to &quot;\`@formivue-design/data-model\`&quot;">​</a></h2><details class="api-symbol"><summary><code>formDocumentFileNames</code> · Export</summary><pre><code>formDocumentFileNames: {
  readonly ui: &quot;ui.json&quot;;
  readonly dataSchema: &quot;data.schema.json&quot;;
  readonly data: &quot;data.json&quot;;
}</code></pre></details><details class="api-symbol"><summary><code>hasSameFormDocumentDefinition</code> · Fonction</summary><pre><code>hasSameFormDocumentDefinition(previous, next)

Paramètres
  previous: FormDocuments
  next: FormDocuments

Retour
boolean</code></pre></details><details class="api-symbol"><summary><code>parseDocumentProject</code> · Fonction</summary><p><a href="#usage-2">Reprendre un projet</a></p><pre><code>parseDocumentProject(source, options?, validators?)

Paramètres
  source: string
  options?: CompileFormDocumentOptions
  validators?: ProjectExtensionValidators

Retour
DocumentProjectArchive</code></pre><strong>Exemple d’appel</strong><pre><code>const { canvas, state } = parseDocumentProject(json)</code></pre></details><details class="api-symbol"><summary><code>parseTranslationCsv</code> · Fonction</summary><p>Accept comma and semicolon exports, preserving newlines inside quoted cells.</p><pre><code>parseTranslationCsv(input)

Paramètres
  input: string

Retour
TranslationRow[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L93">Extrait du test</a></strong><pre><code>parseTranslationCsv(csv)</code></pre></details><details class="api-symbol"><summary><code>stringifyDocumentProject</code> · Fonction</summary><p><a href="#usage-2">Reprendre un projet</a></p><pre><code>stringifyDocumentProject(canvas, state)

Paramètres
  canvas: ITreeNode
  state: SavedDocumentProject

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>stringifyDocumentProject(canvas, state)</code></pre></details><details class="api-symbol"><summary><code>stringifyTranslationCsv</code> · Fonction</summary><pre><code>stringifyTranslationCsv(rows)

Paramètres
  rows: readonly TranslationRow[]

Retour
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L90">Extrait du test</a></strong><pre><code>const csv = stringifyTranslationCsv(data)</code></pre></details><details class="api-symbol"><summary><code>translationRows</code> · Fonction</summary><pre><code>translationRows(records, variant?)

Paramètres
  records: readonly TranslationRecord[]
  variant?: string

Retour
TranslationRow[]</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview</code> · Fonction</summary><pre><code>useDocumentPreview(options?)

Paramètres
  options?: Omit&lt;CompileFormDocumentOptions, &#39;locale&#39;&gt; &amp; {
  locale?: string | Readonly&lt;Ref&lt;string | undefined&gt;&gt;;
}

Retour
{
  applyTranslations: (documents: FormDocuments) =&gt; void;
  document: ShallowRef&lt;{
    form: import(&quot;@formivue/core&quot;).Form&lt;{
      [x: string]: any;
    }&gt;;
    scope: {
      $document: {
        read(pointer: string, base?: string[], columns?: Record&lt;string, string[]&gt;): import(&quot;@formivue/json-schema&quot;).JsonValue;
      };
    };
    readonly revision: number;
    readonly conflicts: string[];
    readonly issues: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    exportData(): import(&quot;@formivue/json-schema&quot;).JsonObject;
    validateDraft: () =&gt; import(&quot;@formivue/json-schema&quot;).JsonObject;
    replaceData: (data: unknown, nextRevision?: number) =&gt; {
      revision: number;
      conflicts: string[];
    };
    applyPatch(update: {
      baseRevision: number;
      revision: number;
      operations: readonly import(&quot;@formivue/json-schema&quot;).JsonPatchOperation[];
    }): {
      revision: number;
      conflicts: string[];
    };
    resolveConflicts(keepDraft: boolean): void;
    dispose(): void;
  } &amp; {
    availableLocales: readonly string[];
    locale: string;
    formProps: import(&quot;@formivue/json-schema&quot;).JsonObject;
    schema: {
      type: &quot;object&quot;;
      properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;&gt;;
      version?: string | (string &amp; {});
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean | (string &amp; {});
      writeOnly?: boolean | (string &amp; {});
      enum?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
      const?: any;
      multipleOf?: number | (string &amp; {});
      maximum?: number | (string &amp; {});
      exclusiveMaximum?: number | (string &amp; {});
      minimum?: number | (string &amp; {});
      exclusiveMinimum?: number | (string &amp; {});
      maxLength?: number | (string &amp; {});
      minLength?: number | (string &amp; {});
      pattern?: string | RegExp | (string &amp; {});
      maxItems?: number | (string &amp; {});
      minItems?: number | (string &amp; {});
      uniqueItems?: boolean | (string &amp; {});
      maxProperties?: number | (string &amp; {});
      minProperties?: number | (string &amp; {});
      required?: string | boolean | string[] | (string &amp; {});
      format?: string | (string &amp; {});
      $ref?: string | (string &amp; {});
      $namespace?: string | (string &amp; {});
      definitions?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      patternProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number | (string &amp; {});
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: (string &amp; {}) | ActionDocument;
      &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean | (string &amp; {});
      &quot;x-hidden&quot;?: boolean | (string &amp; {});
      &quot;x-disabled&quot;?: boolean | (string &amp; {});
      &quot;x-editable&quot;?: boolean | (string &amp; {});
      &quot;x-read-only&quot;?: boolean | (string &amp; {});
      &quot;x-read-pretty&quot;?: boolean | (string &amp; {});
      &quot;x-compile-omitted&quot;?: string[] | (string &amp; {});
    };
    diagnostics: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    setLocale(locale?: string): void;
    exportDocuments(): FormDocuments;
  }, {
    form: import(&quot;@formivue/core&quot;).Form&lt;{
      [x: string]: any;
    }&gt;;
    scope: {
      $document: {
        read(pointer: string, base?: string[], columns?: Record&lt;string, string[]&gt;): import(&quot;@formivue/json-schema&quot;).JsonValue;
      };
    };
    readonly revision: number;
    readonly conflicts: string[];
    readonly issues: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    exportData(): import(&quot;@formivue/json-schema&quot;).JsonObject;
    validateDraft: () =&gt; import(&quot;@formivue/json-schema&quot;).JsonObject;
    replaceData: (data: unknown, nextRevision?: number) =&gt; {
      revision: number;
      conflicts: string[];
    };
    applyPatch(update: {
      baseRevision: number;
      revision: number;
      operations: readonly import(&quot;@formivue/json-schema&quot;).JsonPatchOperation[];
    }): {
      revision: number;
      conflicts: string[];
    };
    resolveConflicts(keepDraft: boolean): void;
    dispose(): void;
  } &amp; {
    availableLocales: readonly string[];
    locale: string;
    formProps: import(&quot;@formivue/json-schema&quot;).JsonObject;
    schema: {
      type: &quot;object&quot;;
      properties: Record&lt;string, import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;&gt;;
      version?: string | (string &amp; {});
      name?: import(&quot;@formivue/json-schema&quot;).SchemaKey | (string &amp; {});
      title?: any;
      description?: any;
      default?: any;
      readOnly?: boolean | (string &amp; {});
      writeOnly?: boolean | (string &amp; {});
      enum?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
      const?: any;
      multipleOf?: number | (string &amp; {});
      maximum?: number | (string &amp; {});
      exclusiveMaximum?: number | (string &amp; {});
      minimum?: number | (string &amp; {});
      exclusiveMinimum?: number | (string &amp; {});
      maxLength?: number | (string &amp; {});
      minLength?: number | (string &amp; {});
      pattern?: string | RegExp | (string &amp; {});
      maxItems?: number | (string &amp; {});
      minItems?: number | (string &amp; {});
      uniqueItems?: boolean | (string &amp; {});
      maxProperties?: number | (string &amp; {});
      minProperties?: number | (string &amp; {});
      required?: string | boolean | string[] | (string &amp; {});
      format?: string | (string &amp; {});
      $ref?: string | (string &amp; {});
      $namespace?: string | (string &amp; {});
      definitions?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      items?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
      additionalItems?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      patternProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
      additionalProperties?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
        [key: symbol]: any;
        [key: \`x-\${string}\`]: any;
        [key: \`x-\${number}\`]: any;
        version?: string;
        name?: import(&quot;@formivue/json-schema&quot;).SchemaKey;
        title?: any;
        description?: any;
        default?: any;
        readOnly?: boolean;
        writeOnly?: boolean;
        type?: import(&quot;@formivue/json-schema&quot;).SchemaTypes;
        enum?: import(&quot;@formivue/json-schema&quot;).SchemaEnum&lt;any&gt;;
        const?: any;
        multipleOf?: number;
        maximum?: number;
        exclusiveMaximum?: number;
        minimum?: number;
        exclusiveMinimum?: number;
        maxLength?: number;
        minLength?: number;
        pattern?: string | RegExp;
        maxItems?: number;
        minItems?: number;
        uniqueItems?: boolean;
        maxProperties?: number;
        minProperties?: number;
        required?: string[] | boolean | string;
        format?: string;
        $ref?: string;
        $namespace?: string;
        definitions?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        properties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        items?: import(&quot;@formivue/json-schema&quot;).SchemaItems&lt;any, any, any, any, any, any, any, any&gt;;
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt;any&gt;;
        &quot;x-value&quot;?: any;
        &quot;x-index&quot;?: number;
        &quot;x-pattern&quot;?: any;
        &quot;x-display&quot;?: any;
        &quot;x-validator&quot;?: any;
        &quot;x-decorator&quot;?: any;
        &quot;x-decorator-props&quot;?: any;
        &quot;x-component&quot;?: any;
        &quot;x-component-props&quot;?: any;
        &quot;x-actions&quot;?: ActionDocument;
        &quot;x-declarative-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
        &quot;x-reactions&quot;?: import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
        &quot;x-content&quot;?: any;
        &quot;x-data&quot;?: any;
        &quot;x-visible&quot;?: boolean;
        &quot;x-hidden&quot;?: boolean;
        &quot;x-disabled&quot;?: boolean;
        &quot;x-editable&quot;?: boolean;
        &quot;x-read-only&quot;?: boolean;
        &quot;x-read-pretty&quot;?: boolean;
        &quot;x-compile-omitted&quot;?: string[];
      }&gt;;
      &quot;x-value&quot;?: any;
      &quot;x-index&quot;?: number | (string &amp; {});
      &quot;x-pattern&quot;?: any;
      &quot;x-display&quot;?: any;
      &quot;x-validator&quot;?: any;
      &quot;x-decorator&quot;?: any;
      &quot;x-decorator-props&quot;?: any;
      &quot;x-component&quot;?: any;
      &quot;x-component-props&quot;?: any;
      &quot;x-actions&quot;?: (string &amp; {}) | ActionDocument;
      &quot;x-declarative-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).DeclarativeReactions;
      &quot;x-reactions&quot;?: (string &amp; {}) | import(&quot;@formivue/json-schema&quot;).SchemaReactions&lt;any&gt;;
      &quot;x-content&quot;?: any;
      &quot;x-data&quot;?: any;
      &quot;x-visible&quot;?: boolean | (string &amp; {});
      &quot;x-hidden&quot;?: boolean | (string &amp; {});
      &quot;x-disabled&quot;?: boolean | (string &amp; {});
      &quot;x-editable&quot;?: boolean | (string &amp; {});
      &quot;x-read-only&quot;?: boolean | (string &amp; {});
      &quot;x-read-pretty&quot;?: boolean | (string &amp; {});
      &quot;x-compile-omitted&quot;?: string[] | (string &amp; {});
    };
    diagnostics: import(&quot;@formivue/json-schema&quot;).DocumentIssue[];
    setLocale(locale?: string): void;
    exportDocuments(): FormDocuments;
  }&gt;;
  setLocale: (next?: string) =&gt; void;
  apply: (documents: FormDocuments) =&gt; string[];
  replace: (documents?: FormDocuments, beforeReplace?: () =&gt; void) =&gt; void;
  clear: () =&gt; void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L57">Extrait du test</a></strong><pre><code>const preview = useDocumentPreview()</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.applyTranslations</code> · Méthode</summary><p>Actualise les libellés traduits de l’aperçu sans reconstruire toute la session.</p><p><a href="#usage-1">Brouillon, aperçu et archive</a></p><pre><code>useDocumentPreview.applyTranslations(documents)

Paramètres
  documents: FormDocuments

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentPreview.applyTranslations(translatedDocuments)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.setLocale</code> · Méthode</summary><p>Choisit la langue de l’aperçu avant vérification des libellés.</p><pre><code>useDocumentPreview.setLocale(next?)

Paramètres
  next?: string

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L168">Extrait du test</a></strong><pre><code>preview.setLocale(&#39;en&#39;)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.apply</code> · Méthode</summary><p>Applique les documents courants à l’aperçu et examine la session obtenue.</p><p><a href="#usage-1">Brouillon, aperçu et archive</a></p><pre><code>useDocumentPreview.apply(documents)

Paramètres
  documents: FormDocuments

Retour
string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L60">Extrait du test</a></strong><pre><code>preview.apply(original)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.replace</code> · Méthode</summary><p>Installe une nouvelle session d’aperçu. Utilisez le rappel pour conserver les modifications avant remplacement.</p><pre><code>useDocumentPreview.replace(documents?, beforeReplace?)

Paramètres
  documents?: FormDocuments
  beforeReplace?: () =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L164">Extrait du test</a></strong><pre><code>preview.replace(source)</code></pre></details><details class="api-symbol"><summary><code>useDocumentPreview.clear</code> · Méthode</summary><p>Libère la session d’aperçu active à la fermeture du panneau.</p><p><a href="#usage-1">Brouillon, aperçu et archive</a></p><pre><code>useDocumentPreview.clear()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-preview.spec.ts#L77">Extrait du test</a></strong><pre><code>preview.clear()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject</code> · Fonction</summary><p><a href="#usage-1">Brouillon, aperçu et archive</a></p><pre><code>useDocumentProject({ documentOptions: options, extensionValidators, applyPreview, explicitPreviewOnly, preserveVariantDataDrafts, applyTranslationPreview, clearTranslationPreview, translationReactionWrites, persistence })

Paramètres
  { documentOptions: options, extensionValidators, applyPreview, explicitPreviewOnly, preserveVariantDataDrafts, applyTranslationPreview, clearTranslationPreview, translationReactionWrites, persistence }: DocumentProjectOptions

Retour
{
  project: ComputedRef&lt;FormDocumentProject&gt;;
  selected: ComputedRef&lt;string&gt;;
  files: ComputedRef&lt;FormDocumentJson&gt;;
  reconciliation: ShallowRef&lt;Reconciliation, Reconciliation&gt;;
  cancelReconciliation: () =&gt; void;
  storageError: ShallowRef&lt;boolean, boolean&gt;;
  translationReport(tree: TreeNode): {
    coverage: {
      hidden: number;
      explicit: number;
      inherited: number;
      fallback: number;
      missing: number;
      locale: string;
      total: number;
      covered: number;
    }[];
    records: import(&quot;@formivue-design/formivue-transformer&quot;).TranslationRecord[];
  };
  translationModel: (componentId: string, tree?: TreeNode) =&gt; {
    root: any;
    binding: any;
    rows: any;
    resources: Readonly&lt;Record&lt;string, import(&quot;@formivue/json-schema&quot;).JsonDataSchema&gt;&gt;;
  };
  commitTranslation: (node: TreeNode, patch: TranslationPatch) =&gt; void;
  beginTranslationBatch: () =&gt; {
    review(rows: readonly TranslationRow[]): {
      issues: TranslationBatchIssue[];
      changes: TranslationChange[];
      count: number;
      apply(): void | readonly string[];
    };
  };
  connectTranslations: (tree: TreeNode) =&gt; () =&gt; void;
  translationError: ShallowRef&lt;boolean, boolean&gt;;
  translationBlocker: ComputedRef&lt;{
    kind: &quot;reconciliation&quot;;
    drafts?: undefined;
  } | {
    kind: &quot;drafts&quot;;
    drafts: string[];
  }&gt;;
  translationRevision: ComputedRef&lt;number&gt;;
  appliedUi: ComputedRef&lt;import(&quot;@formivue-design/formivue-transformer&quot;).UiDocument&gt;;
  previewSources: ComputedRef&lt;{
    id: string;
    kind: &quot;base&quot; | &quot;variant&quot; | &quot;draft&quot; | &quot;applied&quot;;
    name?: string;
    read: () =&gt; FormDocuments;
  }[]&gt;;
  extensions: ComputedRef&lt;Record&lt;string, unknown&gt;&gt;;
  setExtensions: (changes: Record&lt;string, unknown&gt;) =&gt; void;
  setExtension(key: string, document: unknown): void;
  exportArchive(canvas: ITreeNode): string;
  readArchive(source: string): DocumentProjectArchive;
  importArchive(archive: DocumentProjectArchive, tree?: TreeNode): void;
  restoreReconciliation: (tree: TreeNode) =&gt; void;
  hasDraft: ComputedRef&lt;any&gt;;
  generate: (tree: TreeNode) =&gt; void;
  choose: (name: string) =&gt; void;
  addVariant: (name: string, duplicate: boolean) =&gt; void;
  edit: (next: FormDocumentJson) =&gt; void;
  reviewRename: (change: DocumentPropertyRename) =&gt; ReviewedChange;
  reviewMove: (change: DocumentPropertyMove) =&gt; ReviewedChange;
  apply: (documents: FormDocuments) =&gt; void | readonly string[];
  resetDraft: () =&gt; void;
  restorePreview(): void;
  clearPreview(): void;
  install(project: FormDocumentProject): void;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/archive-trust.spec.ts#L37">Extrait du test</a></strong><pre><code>const restrictedProject = useDocumentProject({ applyPreview: () =&gt; {} })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.cancelReconciliation</code> · Méthode</summary><p>Ferme la revue de migration en attente sans appliquer les changements proposés.</p><pre><code>useDocumentProject.cancelReconciliation()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L370">Extrait du test</a></strong><pre><code>target.cancelReconciliation()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.translationReport</code> · Méthode</summary><p>Examine la couverture des traductions du canevas avant export du projet.</p><pre><code>useDocumentProject.translationReport(tree)

Paramètres
  tree: TreeNode

Retour
{
    coverage: {
      hidden: number;
      explicit: number;
      inherited: number;
      fallback: number;
      missing: number;
      locale: string;
      total: number;
      covered: number;
    }[];
    records: import(&quot;@formivue-design/formivue-transformer&quot;).TranslationRecord[];
  }</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentProject.translationReport(tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.translationModel</code> · Méthode</summary><p>Obtient les informations de traduction d’un composant via son identifiant de nœud.</p><pre><code>useDocumentProject.translationModel(componentId, tree?)

Paramètres
  componentId: string
  tree?: TreeNode

Retour
{
    root: any;
    binding: any;
    rows: any;
    resources: Readonly&lt;Record&lt;string, import(&quot;@formivue/json-schema&quot;).JsonDataSchema&gt;&gt;;
  }</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentProject.translationModel(&#39;billing&#39;, tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.commitTranslation</code> · Méthode</summary><p>Applique les messages modifiés au nœud sélectionné via les traductions du projet.</p><pre><code>useDocumentProject.commitTranslation(node, patch)

Paramètres
  node: TreeNode
  patch: TranslationPatch

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-sync.spec.ts#L215">Extrait du test</a></strong><pre><code>model.commitTranslation(field(), { &#39;x-component-props&#39;: { options: items } })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.beginTranslationBatch</code> · Méthode</summary><p>Regroupe plusieurs modifications de traduction avant actualisation des vues dépendantes.</p><pre><code>useDocumentProject.beginTranslationBatch()

Paramètres
  Aucun

Retour
{
    review(rows: readonly TranslationRow[]): {
      issues: TranslationBatchIssue[];
      changes: TranslationChange[];
      count: number;
      apply(): void | readonly string[];
    };
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L119">Extrait du test</a></strong><pre><code>const batch = model.beginTranslationBatch()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.connectTranslations</code> · Méthode</summary><p>Relie l’arbre du canevas chargé aux traductions du projet.</p><pre><code>useDocumentProject.connectTranslations(tree)

Paramètres
  tree: TreeNode

Retour
() =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentProject.connectTranslations(tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.setExtensions</code> · Méthode</summary><p>Applique ensemble les documents d’extension associés pour synchroniser le projet.</p><pre><code>useDocumentProject.setExtensions(changes)

Paramètres
  changes: Record&lt;string, unknown&gt;

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentProject.setExtensions(extensionChanges)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.setExtension</code> · Méthode</summary><p>Actualise une extension par clé en conservant les autres documents du projet.</p><pre><code>useDocumentProject.setExtension(key, document)

Paramètres
  key: string
  document: unknown

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentProject.setExtension(extensionKey, extensionDocument)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.exportArchive</code> · Méthode</summary><p>Réunit le canevas courant et les documents du projet pour réouverture.</p><pre><code>useDocumentProject.exportArchive(canvas)

Paramètres
  canvas: ITreeNode

Retour
string</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L322">Extrait du test</a></strong><pre><code>const source = model.exportArchive(proposed.serialize())</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.readArchive</code> · Méthode</summary><p>Lit une archive avant de décider de l’importer dans le projet actif.</p><pre><code>useDocumentProject.readArchive(source)

Paramètres
  source: string

Retour
DocumentProjectArchive</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L325">Extrait du test</a></strong><pre><code>const archive = target.readArchive(source)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.importArchive</code> · Méthode</summary><p>Charge l’archive dans le projet avec l’arbre du canevas associé.</p><pre><code>useDocumentProject.importArchive(archive, tree?)

Paramètres
  archive: DocumentProjectArchive
  tree?: TreeNode

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L327">Extrait du test</a></strong><pre><code>target.importArchive(archive, tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.restoreReconciliation</code> · Méthode</summary><p>Rouvre la réconciliation en attente sur l’arbre du designer restauré.</p><pre><code>useDocumentProject.restoreReconciliation(tree)

Paramètres
  tree: TreeNode

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L336">Extrait du test</a></strong><pre><code>reloaded.restoreReconciliation(tree)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.generate</code> · Méthode</summary><p>Produit les documents du projet depuis l’arbre courant. Vérifiez les changements de liaison avant application.</p><pre><code>useDocumentProject.generate(tree)

Paramètres
  tree: TreeNode

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L135">Extrait du test</a></strong><pre><code>model.generate(canvas)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.choose</code> · Méthode</summary><p>Sélectionne la variante nommée avant de modifier ses réponses.</p><p><a href="#usage-1">Brouillon, aperçu et archive</a></p><pre><code>useDocumentProject.choose(name)

Paramètres
  name: string

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L144">Extrait du test</a></strong><pre><code>model.choose(&#39;&#39;)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.addVariant</code> · Méthode</summary><p>Crée une variante de données nommée. Activez la duplication pour partir d’un exemple existant.</p><pre><code>useDocumentProject.addVariant(name, duplicate)

Paramètres
  name: string
  duplicate: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L136">Extrait du test</a></strong><pre><code>model.addVariant(&#39;API&#39;, false)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.edit</code> · Méthode</summary><p>Actualise le brouillon de travail avant revue ou application des modifications.</p><p><a href="#usage-1">Brouillon, aperçu et archive</a></p><pre><code>useDocumentProject.edit(next)

Paramètres
  next: FormDocumentJson

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L234">Extrait du test</a></strong><pre><code>model.edit(stringifyFormDocuments(edited))</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.reviewRename</code> · Méthode</summary><p>Examine les liaisons et chemins affectés avant d’accepter un renommage.</p><pre><code>useDocumentProject.reviewRename(change)

Paramètres
  change: DocumentPropertyRename

Retour
ReviewedChange</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L731">Extrait du test</a></strong><pre><code>model
        .reviewRename({ path: [&#39;reference&#39;], key: &#39;draft_reference&#39; })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.reviewMove</code> · Méthode</summary><p>Vérifie les changements de chemins dus au déplacement vers un autre conteneur.</p><pre><code>useDocumentProject.reviewMove(change)

Paramètres
  change: DocumentPropertyMove

Retour
ReviewedChange</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L480">Extrait du test</a></strong><pre><code>model.reviewMove({ path: [&#39;price&#39;], to: [&#39;billing&#39;, &#39;price&#39;] })</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.apply</code> · Méthode</summary><p>Applique les documents vérifiés au projet après modification du brouillon.</p><pre><code>useDocumentProject.apply(documents)

Paramètres
  documents: FormDocuments

Retour
void | readonly string[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L142">Extrait du test</a></strong><pre><code>model.apply(custom)</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.resetDraft</code> · Méthode</summary><p>Abandonne les changements du brouillon pour retrouver l’état de référence du projet.</p><p><a href="#usage-1">Brouillon, aperçu et archive</a></p><pre><code>useDocumentProject.resetDraft()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-batch.spec.ts#L206">Extrait du test</a></strong><pre><code>model.resetDraft()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.restorePreview</code> · Méthode</summary><p>Rétablit l’aperçu depuis le projet après une modification temporaire.</p><pre><code>useDocumentProject.restorePreview()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/document-project.spec.ts#L568">Extrait du test</a></strong><pre><code>restored.restorePreview()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.clearPreview</code> · Méthode</summary><p>Libère l’aperçu courant en quittant la vue du projet.</p><pre><code>useDocumentProject.clearPreview()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentProject.clearPreview()</code></pre></details><details class="api-symbol"><summary><code>useDocumentProject.install</code> · Méthode</summary><p>Installe un projet déjà chargé comme nouveau contexte d’édition.</p><pre><code>useDocumentProject.install(project)

Paramètres
  project: FormDocumentProject

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>useDocumentProject.install(loadedProject)</code></pre></details><h3 id="class-translationcsverror" tabindex="-1"><code>TranslationCsvError</code> <a class="header-anchor" href="#class-translationcsverror" aria-label="Permalink to &quot;\`TranslationCsvError\` {#class-translationcsverror}&quot;">​</a></h3><details class="api-symbol"><summary><code>TranslationCsvError</code> · Classe</summary><pre><code>TranslationCsvError extends Error
readonly row: number;
readonly code: &#39;header&#39; | &#39;columns&#39; | &#39;quotes&#39; | &#39;empty&#39;;</code></pre></details><details class="api-symbol"><summary><code>new TranslationCsvError</code> · Constructeur</summary><pre><code>new TranslationCsvError(row, code)

Paramètres
  row: number
  code: &#39;header&#39; | &#39;columns&#39; | &#39;quotes&#39; | &#39;empty&#39;

Retour
TranslationCsvError</code></pre></details><h2 id="formivue-design-data-model-ui" tabindex="-1"><code>@formivue-design/data-model/ui</code> <a class="header-anchor" href="#formivue-design-data-model-ui" aria-label="Permalink to &quot;\`@formivue-design/data-model/ui\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createDocumentMessages</code> · Fonction</summary><pre><code>createDocumentMessages(locale?)

Paramètres
  locale?: () =&gt; string

Retour
{
  message: (text: Message, params?: Record&lt;string, string | number&gt;) =&gt; string;
  documentError: (error: unknown) =&gt; string;
  validationMessage: (detail: string, code?: string) =&gt; string;
  conflictMessage: (paths: readonly string[]) =&gt; string;
}</code></pre></details><details class="api-symbol"><summary><code>documentMessages.message</code> · Méthode</summary><p>Formate un libellé localisé avec des valeurs de substitution nommées.</p><pre><code>documentMessages.message(text, params?)

Paramètres
  text: Message
  params?: Record&lt;string, string | number&gt;

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>documentMessages.message(label, { name: &#39;city&#39; })</code></pre></details><details class="api-symbol"><summary><code>documentMessages.documentError</code> · Méthode</summary><p>Convertit une erreur de document en message destiné à l’éditeur.</p><pre><code>documentMessages.documentError(error)

Paramètres
  error: unknown

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>documentMessages.documentError(error)</code></pre></details><details class="api-symbol"><summary><code>documentMessages.validationMessage</code> · Méthode</summary><p>Formate un détail de validation avec le code de diagnostic disponible.</p><pre><code>documentMessages.validationMessage(detail, code?)

Paramètres
  detail: string
  code?: string

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>documentMessages.validationMessage(detail, code)</code></pre></details><details class="api-symbol"><summary><code>documentMessages.conflictMessage</code> · Méthode</summary><p>Présente ensemble les chemins en conflit pour demander une résolution.</p><pre><code>documentMessages.conflictMessage(paths)

Paramètres
  paths: readonly string[]

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>documentMessages.conflictMessage([&#39;address.city&#39;])</code></pre></details><details class="api-symbol"><summary><code>DataModelWidget</code> · Composant Vue</summary><pre><code>props {
  tree: TreeNode
  model: DocumentProject
  options: CompileFormDocumentOptions
  locale?: string
  loadMonaco?: LoadMonaco
  demoHref?: string
  searchable?: boolean
  initialTranslation?: string
  translationFocus?: {
    property: string;
    takeFocus: () =&gt; string | undefined;
  }
  onGenerate: () =&gt; void
  onImport: (archive: DocumentProjectArchive) =&gt; void
  onJson: () =&gt; void
  onNavigate: (id?: string) =&gt; void
  componentLabel?: (id: string) =&gt; string | undefined
}</code></pre></details><details class="api-symbol"><summary><code>DocumentEditorWidget</code> · Composant Vue</summary><pre><code>props {
  tree: TreeNode
  contracts?: DocumentContractRegistry
  hasComponent?: CompileFormDocumentOptions[&quot;hasComponent&quot;]
  locale?: string
  loadMonaco?: LoadMonaco
  trusted?: boolean
  hasDraft?: boolean
  activePart?: keyof FormDocuments
  showVisualSchema?: boolean
  documents?: FormDocuments
  draft?: FormDocumentJson
  onDraft?: (draft: FormDocumentJson) =&gt; void
  onReload?: () =&gt; void
  onModel?: () =&gt; void
  onApply: (documents: FormDocuments) =&gt; readonly string[] | void
  onCanvas: () =&gt; void
}</code></pre></details><details class="api-symbol"><summary><code>downloadJson</code> · Fonction</summary><pre><code>downloadJson(filename, contents)

Paramètres
  filename: string
  contents: string

Retour
void</code></pre></details><details class="api-symbol"><summary><code>TranslationManager</code> · Composant Vue</summary><pre><code>props {
  model: DocumentProject
  tree: TreeNode
  locale?: string
  onNavigate: (record: TranslationRecord) =&gt; void
  onConfigure: () =&gt; void
  onJson: () =&gt; void
}</code></pre></details><h2 id="formivue-design-data-model-styles-css" tabindex="-1"><code>@formivue-design/data-model/styles.css</code> <a class="header-anchor" href="#formivue-design-data-model-styles-css" aria-label="Permalink to &quot;\`@formivue-design/data-model/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/data-model/styles.css&quot;</code></p>`,66)])])}const y=n(r,[["render",s]]);export{p as __pageData,y as default};
