import{_ as a,o as s,c as i,a2 as t}from"./chunks/framework.Bkl9zdtf.js";const h=JSON.parse('{"title":"@formivue/validator","description":"","frontmatter":{},"headers":[],"params":{"pkg":"validator"},"relativePath":"fr/guide/api/validator.md","filePath":"fr/guide/api/[pkg].md"}'),n={name:"fr/guide/api/validator.md"};function r(l,e,o,d,p,c){return s(),i("div",null,[...e[0]||(e[0]=[t(`<h1 id="formivue-validator" tabindex="-1">@formivue/validator <a class="header-anchor" href="#formivue-validator" aria-label="Permalink to &quot;@formivue/validator&quot;">​</a></h1><p>Fournir les <a href="./../validation.html">formats et règles de validation</a> aux champs.</p><h2 id="usage-1" tabindex="-1">Résultats et ordre d’exécution <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Résultats et ordre d’exécution {#usage-1}&quot;">​</a></h2><p><code>validate</code> reçoit la valeur, une règle ou une liste de règles, puis les options. Les règles s’exécutent successivement et chaque promesse est attendue. La réponse regroupe les messages sous <code>error</code>, <code>warning</code> et <code>success</code>. Testez <code>result.error?.length</code> avant de bloquer la progression. Une liste vide est vraie dans une condition JavaScript.</p><p>Avec <code>validateFirst</code>, le premier <strong>message</strong> interrompt la boucle, même s’il s’agit d’un avertissement. Placez les contrôles de présence et de syntaxe avant une requête distante, puis vérifiez que les avertissements ne masquent pas un contrôle bloquant. À l’échelle du formulaire, <code>form.validate()</code> rejette la promesse en cas d’erreurs.</p><h2 id="usage-2" tabindex="-1">Réutiliser une règle <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Réutiliser une règle {#usage-2}&quot;">​</a></h2><p><code>registerValidateFormats</code> associe un nom à une expression régulière réutilisable. <code>registerValidateRules</code> convient à une vérification qui dépend de la valeur et du contexte. Installez ces registres au démarrage. <code>setValidateLanguage</code> modifie une configuration partagée, donc évitez de changer la langue entre deux attentes asynchrones concurrentes.</p><p><code>zodValidator</code> adapte un schéma de champ depuis le sous-chemin <code>@formivue/validator/zod</code>. Il utilise <code>safeParse</code> et restitue le premier message Zod. Si vous validez une adresse complète, associez le schéma objet au groupe ou sélectionnez son sous-schéma pour chaque contrôle. Une vérification réseau nécessite une règle asynchrone dédiée.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Validez une valeur lue dans le formulaire. Attendez le résultat avant d’afficher les erreurs pour la ville vide. <code>validate(value, rules, options)</code> renvoie une promesse dont le résultat contient les tableaux de messages facultatifs <code>error</code>, <code>warning</code> et <code>success</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { validate } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/validator&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> result</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> await</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> validate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values.city, { required: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(result.error)</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Choisir la langue des messages pour un contrôle puis rétablir la langue d’origine.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  getValidateLanguage,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  setValidateLanguage,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  parseValidatorDescriptions,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  validate,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/validator&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> previous</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> getValidateLanguage</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">try</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  setValidateLanguage</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> rules</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> parseValidatorDescriptions</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">([{ required: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }, { min: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">2</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }])</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">  const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> result</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> await</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> validate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, rules)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(result.error)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">finally</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  setValidateLanguage</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(previous)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">}</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-validator-1" tabindex="-1"><code>@formivue/validator</code> <a class="header-anchor" href="#formivue-validator-1" aria-label="Permalink to &quot;\`@formivue/validator\`&quot;">​</a></h2><details class="api-symbol"><summary><code>getLocaleByPath</code> · Fonction</summary><pre><code>getLocaleByPath(path, lang?)

Paramètres
  path: string
  lang?: string

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L20">Extrait du test</a></strong><pre><code>getLocaleByPath(&#39;pattern&#39;, &#39;vi&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateFormats</code> · Fonction</summary><pre><code>getValidateFormats(key?)

Paramètres
  key?: string

Retour
any</code></pre></details><details class="api-symbol"><summary><code>getValidateLanguage</code> · Fonction</summary><pre><code>getValidateLanguage()

Paramètres
  Aucun

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>const previous = getValidateLanguage()</code></pre></details><details class="api-symbol"><summary><code>getValidateLocale</code> · Fonction</summary><pre><code>getValidateLocale(path)

Paramètres
  path: string

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L26">Extrait du test</a></strong><pre><code>getValidateLocale(&#39;pattern&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateLocaleIOSCode</code> · Fonction</summary><pre><code>getValidateLocaleIOSCode(language)

Paramètres
  language: string

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L10">Extrait du test</a></strong><pre><code>getValidateLocaleIOSCode(&#39;en-US&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateMessageTemplateEngine</code> · Fonction</summary><pre><code>getValidateMessageTemplateEngine()

Paramètres
  Aucun

Retour
any</code></pre></details><details class="api-symbol"><summary><code>getValidateRules</code> · Fonction</summary><pre><code>getValidateRules&lt;T&gt;(key?)

Paramètres
  key?: T

Retour
T extends string ? ValidatorFunction : IRegistryRules</code></pre></details><details class="api-symbol"><summary><code>isValidateResult</code> · Fonction</summary><pre><code>isValidateResult(obj)

Paramètres
  obj: any

Retour
obj is IValidateResult</code></pre></details><details class="api-symbol"><summary><code>parseValidator</code> · Fonction</summary><pre><code>parseValidator&lt;Context = any&gt;(validator, options?)

Paramètres
  validator: Validator&lt;Context&gt;
  options?: IValidatorOptions

Retour
ValidatorParsedFunction&lt;Context&gt;[]</code></pre></details><details class="api-symbol"><summary><code>parseValidatorDescription</code> · Fonction</summary><pre><code>parseValidatorDescription(description)

Paramètres
  description: ValidatorDescription

Retour
IValidatorRules</code></pre></details><details class="api-symbol"><summary><code>parseValidatorDescriptions</code> · Fonction</summary><pre><code>parseValidatorDescriptions&lt;Context = any&gt;(validator)

Paramètres
  validator: Validator&lt;Context&gt;

Retour
IValidatorRules[]</code></pre><strong>Exemple d’appel</strong><pre><code>const rules = parseValidatorDescriptions([{ required: true }, { min: 2 }])</code></pre></details><details class="api-symbol"><summary><code>parseValidatorRules</code> · Fonction</summary><pre><code>parseValidatorRules(rules?)

Paramètres
  rules?: IValidatorRules

Retour
ValidatorParsedFunction[]</code></pre></details><details class="api-symbol"><summary><code>registerValidateFormats</code> · Fonction</summary><p><a href="#usage-2">Réutiliser une règle</a></p><pre><code>registerValidateFormats(formats)

Paramètres
  formats: IRegistryFormats

Retour
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateLocale</code> · Fonction</summary><pre><code>registerValidateLocale(locale)

Paramètres
  locale: IRegistryLocales

Retour
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateMessageTemplateEngine</code> · Fonction</summary><pre><code>registerValidateMessageTemplateEngine(template)

Paramètres
  template: (message: ValidatorFunctionResponse, context: any) =&gt; any

Retour
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateRules</code> · Fonction</summary><p><a href="#usage-2">Réutiliser une règle</a></p><pre><code>registerValidateRules(rules)

Paramètres
  rules: IRegistryRules

Retour
void</code></pre></details><details class="api-symbol"><summary><code>setValidateLanguage</code> · Fonction</summary><p><a href="#usage-2">Réutiliser une règle</a></p><pre><code>setValidateLanguage(lang)

Paramètres
  lang: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>setValidateLanguage(&#39;fr&#39;)</code></pre></details><details class="api-symbol"><summary><code>validate</code> · Fonction</summary><p><a href="#usage-1">Résultats et ordre d’exécution</a></p><pre><code>validate&lt;Context = any&gt;(value, validator, options?)

Paramètres
  value: any
  validator: Validator&lt;Context&gt;
  options?: IValidatorOptions&lt;Context&gt;

Retour
Promise&lt;IValidateResults&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const result = await validate(&#39;&#39;, rules)</code></pre></details><h2 id="formivue-validator-zod" tabindex="-1"><code>@formivue/validator/zod</code> <a class="header-anchor" href="#formivue-validator-zod" aria-label="Permalink to &quot;\`@formivue/validator/zod\`&quot;">​</a></h2><details class="api-symbol"><summary><code>zodValidator</code> · Fonction</summary><p>Pont zod →</p><p><a href="#usage-2">Réutiliser une règle</a></p><pre><code>zodValidator&lt;T&gt;(schema)

Paramètres
  schema: FieldSchema&lt;T&gt;

Retour
(value: unknown) =&gt; Promise&lt;IValidateResult | null&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/zod.spec.ts#L11">Extrait du test</a></strong><pre><code>const validate = zodValidator(schema)</code></pre></details>`,37)])])}const g=a(n,[["render",r]]);export{h as __pageData,g as default};
