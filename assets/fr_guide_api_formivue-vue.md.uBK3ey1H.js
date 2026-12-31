import{_ as e,o as t,c as o,a2 as a}from"./chunks/framework.Bkl9zdtf.js";const d=JSON.parse('{"title":"@formivue-design/formivue-vue","description":"","frontmatter":{},"headers":[],"params":{"pkg":"formivue-vue"},"relativePath":"fr/guide/api/formivue-vue.md","filePath":"fr/guide/api/[pkg].md"}'),r={name:"fr/guide/api/formivue-vue.md"};function i(s,n,m,u,p,l){return t(),o("div",null,[...n[0]||(n[0]=[a(`<h1 id="formivue-design-formivue-vue" tabindex="-1">@formivue-design/formivue-vue <a class="header-anchor" href="#formivue-design-formivue-vue" aria-label="Permalink to &quot;@formivue-design/formivue-vue&quot;">​</a></h1><p>Ajouter les composants standard et leurs réglages au canevas.</p><h2 id="usage-1" tabindex="-1">Concevoir un composant configurable <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Concevoir un composant configurable {#usage-1}&quot;">​</a></h2><p><code>createFieldSchema</code> assemble les réglages d’un champ de données. Le premier argument précise les réglages propres au composant et le deuxième ceux du décorateur. Utilisez <code>createVoidFieldSchema</code> pour une carte ou un titre qui ne doit pas introduire de valeur. Ces fabriques décrivent le formulaire de propriétés présenté au concepteur.</p><p>Pour une option comme le texte indicatif d’une saisie, suivez son trajet depuis l’éditeur vers <code>x-component-props.placeholder</code>. Modifiez le texte, exportez le canevas et rechargez le JSON après sérialisation. Vérifiez ensuite que le registre de rendu contient le même nom de contrôle.</p><h2 id="usage-2" tabindex="-1">Vérifier les conteneurs <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Vérifier les conteneurs {#usage-2}&quot;">​</a></h2><p><code>ArrayCards</code> et <code>ArrayTable</code> possèdent un modèle de ligne. Placez les contrôles de saisie dans ce modèle et distinguez les commandes de liste des commandes de ligne. Testez au moins deux lignes de valeurs différentes. Un conteneur vide ne permet pas de vérifier les adresses des champs ni la conservation des valeurs au déplacement.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Utilisez le composant de conception sur le canevas et son équivalent dans le rendu. Les deux registres utilisent la clé Input. Le registre du canevas contient les composants de conception. <code>createSchemaField</code> consomme le registre de rendu et renvoie les composants à utiliser sous FormProvider.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Input } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> canvas</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Input }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  components: { Input: Materials.Input, FormItem: Materials.FormItem },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-formivue-vue-1" tabindex="-1"><code>@formivue-design/formivue-vue</code> <a class="header-anchor" href="#formivue-design-formivue-vue-1" aria-label="Permalink to &quot;\`@formivue-design/formivue-vue\`&quot;">​</a></h2><details class="api-symbol"><summary><code>arrayActionPosition</code> · Export</summary><pre><code>arrayActionPosition: {
  top: string;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBase</code> · Composant Vue</summary><pre><code>props {
  disabled?: boolean;
  minItems?: number;
  maxItems?: number;
  itemDefault?: unknown;
  addLabel?: string;
  onAdd?: (index: number) =&gt; void;
  onCopy?: (index: number) =&gt; void;
  onRemove?: (index: number) =&gt; void;
  onMoveDown?: (index: number) =&gt; void;
  onMoveUp?: (index: number) =&gt; void;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseItem</code> · Composant Vue</summary><pre><code>props {
  index: number;
  record: ((index: number) =&gt; Record&lt;string, any&gt;) | Record&lt;string, any&gt;;
}</code></pre></details><details class="api-symbol"><summary><code>ArrayBaseMixin</code> · Export</summary><pre><code>ArrayBaseMixin: {
  mixin: (target: any) =&gt; any;
}</code></pre></details><details class="api-symbol"><summary><code>arrayBaseMixin.mixin</code> · Méthode</summary><p>Associe les outils de tableau au composant avant son ajout au registre.</p><pre><code>arrayBaseMixin.mixin(target)

Paramètres
  target: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>arrayBaseMixin.mixin(ArrayWidget)</code></pre></details><details class="api-symbol"><summary><code>ArrayCards</code> · Export</summary><p><a href="#usage-2">Vérifier les conteneurs</a></p><pre><code>ArrayCards: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>arrayContainerProps</code> · Fonction</summary><pre><code>arrayContainerProps(attrs, className)

Paramètres
  attrs: Record&lt;string, unknown&gt;
  className: string

Retour
{
  id: unknown;
  style: unknown;
  &#39;data-array-inline&#39;: string;
  class: unknown[];
}</code></pre></details><details class="api-symbol"><summary><code>arrayMessage</code> · Fonction</summary><pre><code>arrayMessage(name)

Paramètres
  name: string

Retour
string</code></pre></details><details class="api-symbol"><summary><code>arrayOperations</code> · Export</summary><pre><code>arrayOperations: string[]</code></pre></details><details class="api-symbol"><summary><code>ArrayTable</code> · Export</summary><p><a href="#usage-2">Vérifier les conteneurs</a></p><pre><code>ArrayTable: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Button</code> · Export</summary><pre><code>Button: DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Card</code> · Export</summary><pre><code>Card: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Cascader</code> · Export</summary><pre><code>Cascader: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Checkbox</code> · Export</summary><pre><code>Checkbox: DnFC&lt;any&gt; &amp; {
  Group?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>ComposedPreviewText</code> · Export</summary><pre><code>ComposedPreviewText: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>createArrayBehavior</code> · Fonction</summary><pre><code>createArrayBehavior(name)

Paramètres
  name: string

Retour
import(&quot;@formivue-design/core&quot;).IBehavior[]</code></pre></details><details class="api-symbol"><summary><code>createArrayControl</code> · Fonction</summary><pre><code>createArrayControl(component)

Paramètres
  component: string

Retour
TreeNode</code></pre></details><details class="api-symbol"><summary><code>createArrayRowKeys</code> · Fonction</summary><pre><code>createArrayRowKeys()

Paramètres
  Aucun

Retour
(records: unknown[]) =&gt; string[]</code></pre></details><details class="api-symbol"><summary><code>createComponentSchema</code> · Fonction</summary><pre><code>createComponentSchema(component, decorator)

Paramètres
  component: ISchema
  decorator: ISchema

Retour
{
  &#39;component-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-component-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
  &#39;decorator-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-component-props&#39;: {
      defaultExpand: boolean;
      appearance: string;
    };
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-decorator-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
  &#39;component-style-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-component-props&#39;: {
      defaultExpand: boolean;
      appearance: string;
    };
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-component-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
  &#39;decorator-style-group&#39;: {
    type: string;
    &#39;x-component&#39;: string;
    &#39;x-component-props&#39;: {
      defaultExpand: boolean;
      appearance: string;
    };
    &#39;x-reactions&#39;: {
      fulfill: {
        state: {
          visible: string;
        };
      };
    };
    properties: {
      &#39;x-decorator-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
        additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
        patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
        additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
    };
  };
}</code></pre></details><details class="api-symbol"><summary><code>createFieldSchema</code> · Fonction</summary><p><a href="#usage-1">Concevoir un composant configurable</a></p><pre><code>createFieldSchema(component?, decorator?, defaultValueProps?)

Paramètres
  component?: ISchema
  decorator?: ISchema
  defaultValueProps?: Record&lt;string, unknown&gt;

Retour
ISchema</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/settings-form.spec.ts#L360">Extrait du test</a></strong><pre><code>createFieldSchema(AllSchemas.TreeSelect)</code></pre></details><details class="api-symbol"><summary><code>createVoidFieldSchema</code> · Fonction</summary><p><a href="#usage-1">Concevoir un composant configurable</a></p><pre><code>createVoidFieldSchema(component?, decorator?)

Paramètres
  component?: ISchema
  decorator?: ISchema

Retour
{
  type: string;
  properties: {
    &#39;component-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-component-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;decorator-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-component-props&#39;: {
        defaultExpand: boolean;
        appearance: string;
      };
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-decorator-props&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;component-style-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-component-props&#39;: {
        defaultExpand: boolean;
        appearance: string;
      };
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-component-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;decorator-style-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      &#39;x-component-props&#39;: {
        defaultExpand: boolean;
        appearance: string;
      };
      &#39;x-reactions&#39;: {
        fulfill: {
          state: {
            visible: string;
          };
        };
      };
      properties: {
        &#39;x-decorator-props.style&#39;: import(&quot;@formivue/json-schema&quot;).Stringify&lt;{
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
          additionalItems?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
          patternProperties?: import(&quot;@formivue/json-schema&quot;).SchemaProperties&lt;any, any, any, any, any, any, any, any&gt;;
          additionalProperties?: import(&quot;@formivue/json-schema&quot;).Stringify&lt; /*elided*/ any&gt;;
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
      };
    };
    &#39;field-group&#39;: {
      type: string;
      &#39;x-component&#39;: string;
      properties: {
        name: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
        };
        title: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-reactions&#39;: {
            fulfill: {
              state: {
                hidden: string;
              };
            };
          };
        };
        description: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-reactions&#39;: {
            fulfill: {
              state: {
                hidden: string;
              };
            };
          };
        };
        &#39;x-display&#39;: {
          type: string;
          enum: string[];
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-component-props&#39;: {
            defaultValue: string;
          };
        };
        &#39;x-pattern&#39;: {
          type: string;
          enum: string[];
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
          &#39;x-component-props&#39;: {
            defaultValue: string;
          };
        };
        &#39;x-reactions&#39;: {
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: string;
        };
        &#39;x-decorator&#39;: {
          type: string;
          &#39;x-decorator&#39;: string;
          &#39;x-component&#39;: DefineComponent&lt;ExtractPropTypes&lt;{
            value: {
              type: StringConstructor;
              default: any;
            };
            onChange: {
              type: PropType&lt;(value: string) =&gt; void&gt;;
              default: any;
            };
          }&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
            [key: string]: any;
          }&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, &quot;update:value&quot;[], &quot;update:value&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
            value: {
              type: StringConstructor;
              default: any;
            };
            onChange: {
              type: PropType&lt;(value: string) =&gt; void&gt;;
              default: any;
            };
          }&gt;&gt; &amp; Readonly&lt;{
            &quot;onUpdate:value&quot;?: (...args: any[]) =&gt; any;
          }&gt;, {
            value: string;
            onChange: (value: string) =&gt; void;
          }, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;;
        };
      };
    };
  };
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/vue-settings-form/src/__tests__/settings-form.spec.ts#L464">Extrait du test</a></strong><pre><code>createVoidFieldSchema({
      type: &#39;object&#39;,
      properties: { color: { type: &#39;string&#39;, &#39;x-component&#39;: &#39;Input&#39; } },
    })</code></pre></details><details class="api-symbol"><summary><code>DatePicker</code> · Export</summary><pre><code>DatePicker: DnFC&lt;any&gt; &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Field</code> · Export</summary><p>Utilisez form.createField({ name }) pour une valeur simple. Son chemin désigne la valeur dans form.values.</p><pre><code>Field: DnFC&lt;ISchema&gt;</code></pre></details><details class="api-symbol"><summary><code>Form</code> · Export</summary><p>Récupérez l’instance avec createForm(). Partagez-la entre les champs et le fournisseur Vue d’un même formulaire.</p><pre><code>Form: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>FormActionProvider</code> · Composant Vue</summary><p>Mount under FormProvider. The canvas never installs this provider.</p><pre><code>props {
  locale?: string
  options?: FormActionOptions&lt;any&gt;
  registry?: ActionRegistry
  restricted?: boolean
  authorize?: ActionAuthorization
  library?: ActionLibrary
  read?: ActionInvocation[&quot;read&quot;]
}
Événements {
  start: () =&gt; true;
  result: (result: ActionExecution, kind: ButtonKind, command?: ActionType) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>FormCollapse</code> · Export</summary><pre><code>FormCollapse: DnFC&lt;any&gt; &amp; {
  CollapsePanel?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>FormGrid</code> · Export</summary><pre><code>FormGrid: DnFC&lt;any&gt; &amp; {
  GridColumn?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>FormItem</code> · Composant Vue</summary><pre><code>props {
  label?: string | VNode
  labelFor?: string
  id?: string
  help?: string | string[]
  extra?: string | VNode
  tooltip?: string
  required?: boolean
  validateStatus?: boolean | &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;
}</code></pre></details><details class="api-symbol"><summary><code>FormLayout</code> · Export</summary><pre><code>FormLayout: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>FormTab</code> · Export</summary><pre><code>FormTab: DnFC&lt;any&gt; &amp; {
  TabPane?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>getArrayFooters</code> · Fonction</summary><pre><code>getArrayFooters(schema)

Paramètres
  schema: ISchema

Retour
(SummaryFilters &amp; {
  totalRounding: FooterRounding;
  subtotalRounding?: FooterRounding;
  footerId?: string;
  field: string;
  aggregate: NumberAggregate;
  groupBy?: string;
  filter?: RowFilter;
  label?: string;
})[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/array-footer.spec.ts#L649">Extrait du test</a></strong><pre><code>const definitions = getArrayFooters(schema)</code></pre></details><details class="api-symbol"><summary><code>Input</code> · Export</summary><pre><code>Input: DnFC&lt;any&gt; &amp; {
  TextArea?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Materials</code> · Registre de composants</summary><pre><code>Materials {
  Input: typeof Input
  Password: typeof Password
  NumberPicker: typeof NumberPicker
  Select: typeof Select
  Checkbox: typeof Checkbox
  Radio: typeof Radio
  Switch: typeof Switch
  Slider: typeof Slider
  DatePicker: typeof DatePicker
  TimePicker: typeof TimePicker
  Rate: typeof Rate
  TreeSelect: typeof TreeSelect
  Cascader: typeof Cascader
  Transfer: typeof Transfer
  Upload: typeof Upload
  Text: typeof Text
  ArrayCards: typeof ArrayCards
  ArrayTable: typeof ArrayTable
  Button: typeof Button
  Submit: typeof Submit
  Reset: typeof Reset
  FormItem: typeof FormItem
  Card: typeof Card
  Space: typeof Space
  FormLayout: typeof FormLayout
  FormGrid: typeof FormGrid
  FormTab: typeof FormTab
  FormCollapse: typeof FormCollapse
  PreviewText: typeof PreviewText
}</code></pre></details><details class="api-symbol"><summary><code>NumberPicker</code> · Export</summary><pre><code>NumberPicker: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>ObjectContainer</code> · Export</summary><pre><code>ObjectContainer: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Password</code> · Export</summary><pre><code>Password: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>PreviewText</code> · Composant Vue</summary><pre><code>props {
  value?: any
  placeholder?: string
}</code></pre></details><details class="api-symbol"><summary><code>PreviewTextCompose</code> · Export</summary><pre><code>PreviewTextCompose: IComposedPreviewText</code></pre></details><details class="api-symbol"><summary><code>Radio</code> · Export</summary><pre><code>Radio: DnFC&lt;any&gt; &amp; {
  Group?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Rate</code> · Export</summary><pre><code>Rate: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Reset</code> · Export</summary><pre><code>Reset: DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Select</code> · Export</summary><pre><code>Select: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Slider</code> · Export</summary><pre><code>Slider: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Space</code> · Export</summary><pre><code>Space: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Submit</code> · Export</summary><pre><code>Submit: DnFC&lt;P&gt;</code></pre></details><details class="api-symbol"><summary><code>Switch</code> · Export</summary><pre><code>Switch: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Text</code> · Export</summary><pre><code>Text: DnFC&lt;IFormivueDesignTextProps&gt;</code></pre></details><details class="api-symbol"><summary><code>TimePicker</code> · Export</summary><pre><code>TimePicker: DnFC&lt;any&gt; &amp; {
  RangePicker?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>Transfer</code> · Export</summary><pre><code>Transfer: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>TreeSelect</code> · Export</summary><pre><code>TreeSelect: DnFC&lt;any&gt;</code></pre></details><details class="api-symbol"><summary><code>Upload</code> · Export</summary><pre><code>Upload: DnFC&lt;any&gt; &amp; {
  Dragger?: Component;
}</code></pre></details><details class="api-symbol"><summary><code>useArray</code> · Fonction</summary><pre><code>useArray()

Paramètres
  Aucun

Retour
IArrayBaseContext</code></pre></details><details class="api-symbol"><summary><code>useIndex</code> · Fonction</summary><pre><code>useIndex(index?)

Paramètres
  index?: number

Retour
number</code></pre></details><details class="api-symbol"><summary><code>useRecord</code> · Fonction</summary><pre><code>useRecord(record?)

Paramètres
  record?: any

Retour
any</code></pre></details><h2 id="formivue-design-formivue-vue-styles-css" tabindex="-1"><code>@formivue-design/formivue-vue/styles.css</code> <a class="header-anchor" href="#formivue-design-formivue-vue-styles-css" aria-label="Permalink to &quot;\`@formivue-design/formivue-vue/styles.css\`&quot;">​</a></h2><p><code>import &quot;@formivue-design/formivue-vue/styles.css&quot;</code></p>`,69)])])}const y=e(r,[["render",i]]);export{d as __pageData,y as default};
