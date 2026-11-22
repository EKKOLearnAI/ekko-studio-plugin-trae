// Settings layout adapted from the OMP plugin (MIT, copyright 2026 EKKOLearnAI). See vendor/omp-ui.LICENSE.
const messages = {
  "en": {
    skillsTitle: "Skills", mcpTitle: "MCP servers", title: "Configuration file", add: "Add",
    refresh: "Reload", name: "Name", enable: "Enabled", save: "Save",
    remove: "Delete", saved: "Saved", removeConfirm: "Delete this item?", discard: "Discard unsaved changes?",
    selectSkill: "Select an item or add one.", readOnly: "Managed by an external link", description: "Description", search: "Search name or description",
    total: "Total", disabled: "Disabled", edit: "Edit", cancel: "Cancel",
    global: "Local global", noMatches: "No matching items", engine: "Runtime", native: "Global model",
    provider: "Provider", cliDefault: "CLI default", management: "Open Agent management", applies: "Applies on the next turn.",
    duplicate: "A resource with this name already exists.",
  },
  "zh": {
    skillsTitle: "Skill 管理", mcpTitle: "MCP 管理", title: "配置文件", add: "添加",
    refresh: "刷新", name: "名称", enable: "启用", save: "保存",
    remove: "删除", saved: "已保存", removeConfirm: "删除此项？", discard: "放弃未保存的修改？",
    selectSkill: "选择已有项目，或点击添加。", readOnly: "此项由外部链接管理", description: "描述", search: "搜索名称或描述",
    total: "全部", disabled: "已停用", edit: "编辑", cancel: "取消",
    global: "本机全局", noMatches: "没有匹配的项目", engine: "运行环境", native: "全局模型",
    provider: "提供商", cliDefault: "CLI 默认值", management: "打开 Agent 管理", applies: "修改将在下一轮生效。",
    duplicate: "这个名称已经存在，请编辑现有项目。",
  },
  "zh-TW": {
    skillsTitle: "Skill 管理", mcpTitle: "MCP 管理", title: "設定檔", add: "新增",
    refresh: "重新整理", name: "名稱", enable: "啟用", save: "儲存",
    remove: "刪除", saved: "已儲存", removeConfirm: "刪除此項？", discard: "放棄未儲存的修改？",
    selectSkill: "選取項目或按新增。", readOnly: "此項由外部連結管理", description: "描述", search: "搜尋名稱或描述",
    total: "全部", disabled: "已停用", edit: "編輯", cancel: "取消",
    global: "本機全域", noMatches: "沒有符合的項目", engine: "執行環境", native: "全域模型",
    provider: "供應商", cliDefault: "CLI 預設值", management: "開啟 Agent 管理", applies: "變更將於下一輪生效。",
    duplicate: "此名稱已存在。",
  },
  "ja": {
    skillsTitle: "スキル管理", mcpTitle: "MCP サーバー", title: "設定ファイル", add: "追加",
    refresh: "再読み込み", name: "名前", enable: "有効", save: "保存",
    remove: "削除", saved: "保存しました", removeConfirm: "削除しますか？", discard: "変更を破棄しますか？",
    selectSkill: "項目を選択または追加してください。", readOnly: "外部リンクで管理されています", description: "説明", search: "名前または説明を検索",
    total: "合計", disabled: "無効", edit: "編集", cancel: "キャンセル",
    global: "ローカル共通", noMatches: "該当項目なし", engine: "実行環境", native: "グローバルモデル",
    provider: "プロバイダー", cliDefault: "CLI の既定値", management: "エージェント管理を開く", applies: "変更は次のターンから適用されます。",
    duplicate: "同じ名前の項目があります。",
  },
  "ko": {
    skillsTitle: "스킬 관리", mcpTitle: "MCP 서버", title: "설정 파일", add: "추가",
    refresh: "새로 고침", name: "이름", enable: "활성화", save: "저장",
    remove: "삭제", saved: "저장됨", removeConfirm: "삭제할까요?", discard: "변경을 취소할까요?",
    selectSkill: "항목을 선택하거나 추가하세요.", readOnly: "외부 링크에서 관리하는 항목", description: "설명", search: "이름 또는 설명 검색",
    total: "전체", disabled: "비활성", edit: "편집", cancel: "취소",
    global: "로컬 전역", noMatches: "일치하는 항목 없음", engine: "실행 환경", native: "전역 모델",
    provider: "제공자", cliDefault: "CLI 기본값", management: "에이전트 관리 열기", applies: "다음 턴부터 적용됩니다.",
    duplicate: "이미 존재하는 이름입니다.",
  },
  "fr": {
    skillsTitle: "Compétences", mcpTitle: "Serveurs MCP", title: "Fichier de configuration", add: "Ajouter",
    refresh: "Actualiser", name: "Nom", enable: "Activé", save: "Enregistrer",
    remove: "Supprimer", saved: "Enregistré", removeConfirm: "Supprimer cet élément ?", discard: "Abandonner les modifications ?",
    selectSkill: "Sélectionnez ou ajoutez un élément.", readOnly: "Géré par un lien externe", description: "Description", search: "Rechercher par nom ou description",
    total: "Total", disabled: "Désactivé", edit: "Modifier", cancel: "Annuler",
    global: "Global local", noMatches: "Aucun résultat", engine: "Environnement", native: "Modèle global",
    provider: "Fournisseur", cliDefault: "Par défaut du CLI", management: "Gérer les agents", applies: "Les modifications prennent effet au prochain tour.",
    duplicate: "Ce nom existe déjà.",
  },
  "es": {
    skillsTitle: "Habilidades", mcpTitle: "Servidores MCP", title: "Archivo de configuración", add: "Añadir",
    refresh: "Actualizar", name: "Nombre", enable: "Activado", save: "Guardar",
    remove: "Eliminar", saved: "Guardado", removeConfirm: "¿Eliminar este elemento?", discard: "¿Descartar los cambios?",
    selectSkill: "Selecciona o añade un elemento.", readOnly: "Gestionado por un enlace externo", description: "Descripción", search: "Buscar nombre o descripción",
    total: "Total", disabled: "Desactivado", edit: "Editar", cancel: "Cancelar",
    global: "Global local", noMatches: "Sin resultados", engine: "Entorno", native: "Modelo global",
    provider: "Proveedor", cliDefault: "Predeterminado del CLI", management: "Administrar agentes", applies: "Los cambios se aplican en el siguiente turno.",
    duplicate: "Este nombre ya existe.",
  },
  "de": {
    skillsTitle: "Skills", mcpTitle: "MCP-Server", title: "Konfigurationsdatei", add: "Hinzufügen",
    refresh: "Neu laden", name: "Name", enable: "Aktiv", save: "Speichern",
    remove: "Löschen", saved: "Gespeichert", removeConfirm: "Eintrag löschen?", discard: "Änderungen verwerfen?",
    selectSkill: "Eintrag auswählen oder hinzufügen.", readOnly: "Über einen externen Link verwaltet", description: "Beschreibung", search: "Name oder Beschreibung suchen",
    total: "Gesamt", disabled: "Deaktiviert", edit: "Bearbeiten", cancel: "Abbrechen",
    global: "Lokal global", noMatches: "Keine Treffer", engine: "Laufzeitumgebung", native: "Globales Modell",
    provider: "Anbieter", cliDefault: "CLI-Standard", management: "Agenten verwalten", applies: "Änderungen gelten ab der nächsten Runde.",
    duplicate: "Dieser Name existiert bereits.",
  },
  "pt": {
    skillsTitle: "Habilidades", mcpTitle: "Servidores MCP", title: "Arquivo de configuração", add: "Adicionar",
    refresh: "Atualizar", name: "Nome", enable: "Ativado", save: "Salvar",
    remove: "Excluir", saved: "Salvo", removeConfirm: "Excluir este item?", discard: "Descartar as alterações?",
    selectSkill: "Selecione ou adicione um item.", readOnly: "Gerenciado por um link externo", description: "Descrição", search: "Buscar por nome ou descrição",
    total: "Total", disabled: "Desativado", edit: "Editar", cancel: "Cancelar",
    global: "Global local", noMatches: "Nenhum resultado", engine: "Ambiente", native: "Modelo global",
    provider: "Provedor", cliDefault: "Padrão da CLI", management: "Gerenciar agentes", applies: "As alterações se aplicam no próximo turno.",
    duplicate: "Este nome já existe.",
  },
  "ru": {
    skillsTitle: "Навыки", mcpTitle: "Серверы MCP", title: "Файл конфигурации", add: "Добавить",
    refresh: "Обновить", name: "Имя", enable: "Включено", save: "Сохранить",
    remove: "Удалить", saved: "Сохранено", removeConfirm: "Удалить элемент?", discard: "Отменить изменения?",
    selectSkill: "Выберите или добавьте элемент.", readOnly: "Управляется внешней ссылкой", description: "Описание", search: "Поиск по имени или описанию",
    total: "Всего", disabled: "Отключено", edit: "Изменить", cancel: "Отмена",
    global: "Локальные глобальные", noMatches: "Ничего не найдено", engine: "Среда выполнения", native: "Глобальная модель",
    provider: "Провайдер", cliDefault: "По умолчанию CLI", management: "Управление агентами", applies: "Изменения вступят в силу на следующем ходу.",
    duplicate: "Это имя уже занято.",
  },
  "ar": {
    skillsTitle: "المهارات", mcpTitle: "خوادم MCP", title: "ملف الإعدادات", add: "إضافة",
    refresh: "تحديث", name: "الاسم", enable: "مفعّل", save: "حفظ",
    remove: "حذف", saved: "تم الحفظ", removeConfirm: "حذف هذا العنصر؟", discard: "تجاهل التغييرات؟",
    selectSkill: "اختر عنصرًا أو أضف واحدًا.", readOnly: "تتم إدارته عبر رابط خارجي", description: "الوصف", search: "البحث بالاسم أو الوصف",
    total: "الإجمالي", disabled: "معطّل", edit: "تعديل", cancel: "إلغاء",
    global: "عام محلي", noMatches: "لا توجد نتائج", engine: "بيئة التشغيل", native: "النموذج العام",
    provider: "المزوّد", cliDefault: "إعداد CLI الافتراضي", management: "إدارة الوكلاء", applies: "تسري التغييرات في الدور التالي.",
    duplicate: "هذا الاسم مستخدم.",
  },
  "tr": {
    skillsTitle: "Beceriler", mcpTitle: "MCP sunucuları", title: "Yapılandırma dosyası", add: "Ekle",
    refresh: "Yenile", name: "Ad", enable: "Etkin", save: "Kaydet",
    remove: "Sil", saved: "Kaydedildi", removeConfirm: "Öğe silinsin mi?", discard: "Değişiklikler atılsın mı?",
    selectSkill: "Bir öğe seçin veya ekleyin.", readOnly: "Harici bağlantı ile yönetiliyor", description: "Açıklama", search: "Ada veya açıklamaya göre ara",
    total: "Toplam", disabled: "Devre dışı", edit: "Düzenle", cancel: "İptal",
    global: "Yerel genel", noMatches: "Eşleşme yok", engine: "Çalışma ortamı", native: "Genel model",
    provider: "Sağlayıcı", cliDefault: "CLI varsayılanı", management: "Ajan yönetimini aç", applies: "Değişiklikler sonraki turda uygulanır.",
    duplicate: "Bu ad zaten mevcut.",
  },
}
const details = {
  "en": {
    "skillsIntro": "Manage local TRAE global skills. Edits are saved to native files and apply on the next conversation turn.",
    "mcpIntro": "Manage local TRAE global MCP servers. Edits are saved to native files and apply on the next turn.",
    "sources": "Sources and when changes apply",
    "skillList": "Skill list",
    "addSkill": "Add skill",
    "addMcp": "Add MCP server",
    "emptySkills": "No skills yet. Add a skill to get started.",
    "emptyMcp": "No MCP servers yet. Add a server to get started.",
    "editTitle": "Edit",
    "newTitle": "New",
    "content": "Skill content (Markdown)",
    "contentHelp": "Enter the SKILL.md body. The name and description frontmatter is added automatically.",
    "mcpConfig": "Server configuration (JSON / TOML)",
    "mcpHelp": "Paste one native server object: command / args / env, or type / url / headers. Saved credentials are masked; leave masked values to retain them.",
    "nameHelp": "Use lowercase letters, numbers and hyphens for skills. MCP names also accept uppercase letters and underscores.",
    "descriptionHelp": "Describe when TRAE should use this skill.",
    "enabledLabel": "Enable on the next turn",
    "disable": "Disable",
    "active": "Enabled",
    "configuration": "Runtime configuration",
    "save": "Save settings",
    "retry": "Reload",
    "savedResource": "Saved. Changes apply on the next turn.",
    "intro": "Global mode reads the native TRAE configuration. Scoped mode uses the model selected in Studio.",
    "editFile": "Edit source",
    "model": "Default model",
    "enabled": "Enabled"
  },
  "zh": {
    "skillsIntro": "管理本机 TRAE 全局 Skill，修改同步到原生文件。启用的内容将在下一轮对话中加载。",
    "mcpIntro": "管理本机 TRAE 全局 MCP 服务，修改同步到原生文件。配置将在下一轮生效。",
    "sources": "来源与生效方式",
    "skillList": "Skill 列表",
    "addSkill": "添加 Skill",
    "addMcp": "添加 MCP 服务",
    "emptySkills": "还没有 Skill，点击“添加 Skill”开始。",
    "emptyMcp": "还没有 MCP 服务，点击“添加 MCP 服务”开始。",
    "editTitle": "编辑",
    "newTitle": "新建",
    "content": "Skill 内容（Markdown）",
    "contentHelp": "填写 SKILL.md 的正文；name 和 description 会自动写入文件头。",
    "mcpConfig": "服务配置（JSON / TOML）",
    "mcpHelp": "粘贴一个服务的原生配置对象。支持 command / args / env 或 type / url / headers。已有凭证会遮蔽，保留遮蔽值即可保留原值。",
    "nameHelp": "Skill 使用小写字母、数字和连字符。MCP 名称还可以使用大写字母和下划线。",
    "descriptionHelp": "说明这个 Skill 适合在什么情况下使用。",
    "enabledLabel": "在下一轮运行中启用",
    "disable": "停用",
    "active": "已启用",
    "configuration": "运行配置",
    "save": "保存配置",
    "retry": "重新读取",
    "savedResource": "已保存，将在下一轮生效",
    "intro": "全局模式读取本机 TRAE 配置。scoped 模式使用 Studio 选择的模型。",
    "editFile": "编辑原文件",
    "model": "默认模型",
    "enabled": "已启用",
    "title": "配置编辑"
  }
}

function translations(locale) {
  const tag = locale.replace('_', '-')
  const lang = messages[tag] ? tag : /^zh-(TW|HK|Hant)/i.test(tag) ? 'zh-TW' : tag.split('-')[0]
  const t = messages[lang] || messages.en
  return {
    ...t, skillList: t.skillsTitle, sources: t.global, skillsIntro: t.applies, mcpIntro: t.applies,
    enabled: t.enable, active: t.enable, disable: t.disabled, location: t.title, configuration: t.title,
    addSkill: t.add + ' Skill', addMcp: t.add + ' MCP', emptySkills: t.selectSkill, emptyMcp: t.selectSkill,
    content: 'Markdown', contentHelp: 'SKILL.md', mcpConfig: 'MCP (JSON / TOML)', mcpHelp: 'command / args / env · url / http_headers',
    nameHelp: 'Skill: a–z, 0–9, - · MCP: A–Z, a–z, 0–9, _, -', descriptionHelp: '', intro: t.applies,
    newTitle: t.add, editTitle: t.edit, editFile: t.edit + ' SKILL.md', model: t.native, enabledLabel: t.enable,
    savedResource: t.saved, retry: t.refresh, loadingResources: '…', ...details[lang],
  }
}
// The iframe owns its rendering. Use the host's public theme tokens and the same
// header/card/grid/form dimensions as the other Coding Agent settings pages.
const themeStyles = `
  :root{--omp-space:var(--spacing-scale,1);--omp-border:var(--border-width,1px) solid var(--border-color);color-scheme:var(--studio-color-scheme,normal)}
  html,body,#root{height:100%;min-height:0;margin:0}#root{padding:0}
  .omp-settings,.omp-manager{display:flex;flex-direction:column;width:100%;height:100%;min-height:0;min-width:0;color:var(--text-primary);font:var(--font-size-base,14px)/var(--line-height,1.6) var(--font-family,system-ui);letter-spacing:var(--letter-spacing,normal)}
  .omp-settings button,.omp-manager button{display:inline-flex;align-items:center;justify-content:center;gap:calc(6px * var(--omp-space));min-height:var(--control-height,28px);padding:4px 10px;border:var(--omp-border);border-radius:var(--radius-component,6px);background:transparent;line-height:1.4;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s}
  .omp-settings button:hover,.omp-manager button:hover{background:var(--bg-secondary)}
  .omp-settings button.primary,.omp-manager button.primary{background:var(--accent-primary);border-color:var(--accent-primary);color:var(--omp-on-accent)}
  .omp-settings button.quiet,.omp-manager button.quiet{border-color:transparent}
  .omp-manager button.danger{color:var(--error,var(--text-secondary))}
  .omp-settings button:disabled,.omp-manager button:disabled{opacity:.5;cursor:default}
  .omp-settings input,.omp-settings textarea,.omp-manager input:not([type=checkbox]),.omp-manager textarea{padding:5px 10px;border:var(--omp-border);border-radius:var(--radius-component,6px);background:var(--theme-input-bg,var(--bg-input,var(--bg-secondary)));color:var(--text-primary);font:inherit;min-width:0;max-width:100%}
  .omp-settings input:disabled,.omp-settings textarea:disabled,.omp-manager input:disabled,.omp-manager textarea:disabled{cursor:default;opacity:.5}
  .omp-settings textarea,.omp-manager textarea{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:calc(var(--font-size-base,14px) * 13 / 14);line-height:1.6;resize:vertical}
  .omp-settings :focus-visible,.omp-manager :focus-visible{outline:2px solid var(--accent-primary);outline-offset:2px}
  .omp-page-header{display:flex;flex-shrink:0;align-items:center;justify-content:space-between;gap:calc(12px * var(--omp-space));flex-wrap:wrap;padding:calc(12px * var(--omp-space)) calc(20px * var(--omp-space));border-bottom:var(--omp-border)}
  .omp-page-header h1{font-size:calc(var(--font-size-base,14px) * 16 / 14);font-weight:600;line-height:1.5;margin:0}
  .omp-page-header .omp-buttons{margin-inline-start:auto}
  .omp-page-content{flex:1;min-height:0;overflow:auto;padding:calc(20px * var(--omp-space));display:flex;flex-direction:column;gap:calc(16px * var(--omp-space));min-width:0}
  .omp-manager p,.omp-settings p{margin:0;color:var(--text-secondary);overflow-wrap:anywhere}
  .omp-source-path{display:block;font:calc(var(--font-size-base,14px) * 12 / 14)/1.6 ui-monospace,monospace;color:var(--text-muted,var(--text-secondary));overflow-wrap:anywhere}
  .omp-source-info{font-size:calc(var(--font-size-base,14px) * 12 / 14);color:var(--text-secondary)}
  .omp-source-info summary{cursor:pointer}.omp-source-info p,.omp-source-info code{margin-top:8px}
  .omp-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:calc(12px * var(--omp-space))}
  .omp-stat{padding:calc(14px * var(--omp-space));border:var(--omp-border);border-radius:var(--radius-component,8px);background:var(--theme-card-bg,var(--bg-card));display:flex;flex-direction:column;gap:6px}
  .omp-stat span{font-size:calc(var(--font-size-base,14px) * 11 / 14);color:var(--text-muted,var(--text-secondary))}.omp-stat strong{font-size:calc(var(--font-size-base,14px) * 24 / 14);font-weight:600;line-height:1}.omp-stat.active strong{color:var(--success,var(--accent-primary))}
  .omp-toolbar,.omp-buttons{display:flex;align-items:center;gap:calc(8px * var(--omp-space));flex-wrap:wrap}
  .omp-toolbar .omp-buttons{margin-inline-start:auto}
  .omp-manager .omp-toolbar input{flex:1;max-width:360px;min-width:0}
  .omp-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:calc(14px * var(--omp-space))}
  .omp-row{display:flex;flex-direction:column;gap:calc(12px * var(--omp-space));padding:calc(16px * var(--omp-space));border:var(--omp-border);border-radius:var(--radius-component,8px);background:var(--theme-card-bg,var(--bg-card));min-width:0}
  .omp-summary{flex:1;min-width:0;overflow-wrap:anywhere}.omp-summary strong{font-size:calc(var(--font-size-base,14px) * 15 / 14);font-weight:600}.omp-summary p{font-size:calc(var(--font-size-base,14px) * 13 / 14);margin-top:8px}
  .omp-row-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  .omp-row-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:var(--omp-border);padding-top:10px}
  .omp-badges{display:flex;gap:6px;flex-wrap:wrap}
  .omp-badge{display:inline-flex;padding:1px 7px;border:var(--omp-border);border-radius:var(--radius-component,4px);font-size:calc(var(--font-size-base,14px) * 11 / 14);color:var(--text-secondary)}
  .omp-badge.active{color:var(--success,var(--accent-primary));border-color:currentColor}
  .omp-manager button.omp-switch{flex-shrink:0;min-height:18px;width:32px;height:18px;padding:2px;justify-content:flex-start;border:0;border-radius:12px;background:var(--text-muted)}
  .omp-manager button.omp-switch[aria-checked=true]{background:var(--accent-primary)}
  .omp-switch::after{content:'';width:14px;height:14px;border-radius:50%;background:var(--omp-on-accent);transition:transform .15s}
  .omp-switch[aria-checked=true]::after{transform:translateX(14px)}
  .omp-empty{grid-column:1/-1;text-align:center;padding:48px 16px}
  .omp-dialog{width:min(600px,calc(100vw - 32px));max-height:calc(100vh - 32px);padding:0;border:var(--omp-border);border-radius:var(--radius-component,12px);background:var(--theme-overlay-bg,var(--bg-card));color:var(--text-primary)}
  .omp-dialog::backdrop{background:color-mix(in srgb,var(--text-primary) 30%,transparent)}
  .omp-editor{display:flex;flex-direction:column;gap:calc(16px * var(--omp-space));padding:calc(24px * var(--omp-space));min-width:0}.omp-editor[hidden],.omp-editor [hidden]{display:none}
  .omp-editor h2{font-size:18px;margin:0;font-weight:600}.omp-editor fieldset{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:16px;min-width:0}
  .omp-editor label{display:flex;flex-direction:column;gap:6px}.omp-editor label strong{font-size:14px;font-weight:500}.omp-editor label p{font-size:12px}
  .omp-editor textarea{min-height:220px;width:100%}.omp-editor .omp-check{flex-direction:row;align-items:center;gap:8px}
  .omp-editor>.omp-buttons{justify-content:flex-end;border-top:var(--omp-border);padding-top:16px}
  .omp-message{white-space:pre-wrap;overflow-wrap:anywhere}.omp-message:empty{display:none}.omp-message[role=alert]{border-inline-start:3px solid var(--accent-primary);padding-inline-start:12px}
  .omp-settings [data-theme-surface=card],.omp-manager [data-theme-surface=card]{--omp-border:var(--border-width,1px) solid var(--theme-card-border,var(--border-color));border-radius:var(--theme-card-radius,var(--radius-component,8px));box-shadow:var(--theme-card-shadow,none)}
  .omp-settings [data-theme-surface=input],.omp-manager [data-theme-surface=input]{--omp-border:var(--border-width,1px) solid var(--theme-input-border,var(--border-color));border-radius:var(--theme-input-radius,var(--radius-component,6px));box-shadow:var(--theme-input-shadow,none)}
  .omp-dialog{--omp-border:var(--border-width,1px) solid var(--theme-overlay-border,var(--border-color));border-radius:var(--theme-overlay-radius,var(--radius-component,12px));box-shadow:var(--theme-overlay-shadow,none)}
  .omp-settings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(16px * var(--omp-space));min-width:0}
  .omp-section{display:flex;flex-direction:column;gap:12px;min-width:0;border:var(--omp-border);border-radius:var(--radius-component,10px);padding:calc(16px * var(--omp-space));background:var(--theme-card-bg,var(--bg-card))}
  .omp-section h2{font-size:calc(var(--font-size-base,14px) * 14 / 14);font-weight:600;margin:0}.omp-runtime{grid-column:1/-1}
  .omp-runtime-heading{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.omp-runtime-heading p{font-size:12px}.omp-runtime-heading button{margin-inline-start:auto}.omp-runtime>p{font-size:12px}
  .omp-runtime .omp-field{display:grid;grid-template-columns:minmax(160px,1fr) minmax(200px,1fr);align-items:center;gap:4px 24px;margin:0}.omp-runtime .omp-field p{grid-column:1;font-size:12px}.omp-runtime .omp-field input{grid-column:2;grid-row:1/3}
  .omp-field{display:flex;flex-direction:column;gap:6px;margin:0}.omp-field strong{font-size:13px;font-weight:500}.omp-field input,.omp-field textarea{width:100%}.omp-field p{font-size:12px}
  .omp-section .omp-field:has(textarea){flex:1}.omp-field textarea{flex:1;min-height:260px}
  .omp-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.omp-settings a{color:var(--accent-primary)}.omp-settings summary{cursor:pointer;color:var(--text-secondary)}.omp-settings pre{white-space:pre-wrap;overflow-wrap:anywhere}
  .omp-skills .omp-page-content{padding:0;overflow:hidden;gap:0}
  .omp-skills-layout{display:flex;flex:1;min-width:0;min-height:0}
  .omp-skills-sidebar{display:flex;flex-direction:column;width:280px;flex-shrink:0;min-height:0;border-inline-end:var(--omp-border);overflow:auto}
  .omp-skills-sidebar .omp-source-info{padding:12px;border-top:var(--omp-border);margin-top:auto}
  .omp-skills-sidebar .omp-message{padding:12px}
  .omp-skills .omp-items{display:flex;flex-direction:column;gap:2px;padding:8px}
  .omp-skill-group{margin:8px 4px 4px;font-size:12px;font-weight:500;color:var(--text-muted)}
  .omp-manager .omp-skill-select{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-width:0;text-align:start;padding:8px 12px;border-color:transparent;background:transparent;white-space:normal}
  .omp-manager .omp-skill-select[aria-pressed=true]{background:color-mix(in srgb,var(--accent-primary) 10%,transparent);color:var(--text-primary)}
  .omp-skill-select strong,.omp-skill-select small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.omp-skill-select strong{font-size:13px;font-weight:500}.omp-skill-select small{font-size:11px;color:var(--text-muted,var(--text-secondary))}.omp-skill-select .omp-summary{overflow:hidden}
  .omp-skill-dot{width:6px;height:6px;flex-shrink:0;border-radius:50%;background:var(--text-muted)}.omp-skill-dot.active{background:var(--success,var(--accent-primary))}
  .omp-skill-detail{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;overflow:auto;padding:calc(16px * var(--omp-space)) calc(20px * var(--omp-space));gap:12px}
  .omp-detail-heading{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-bottom:12px;border-bottom:var(--omp-border)}.omp-detail-heading h2{margin:0;font-size:15px;font-weight:600;overflow-wrap:anywhere}
  .omp-file-heading{padding:8px 0;border-bottom:var(--omp-border);font:12px ui-monospace,monospace;color:var(--text-muted)}
  .omp-manager button.omp-file-link{display:inline;padding:0;min-height:0;border:0;font:inherit;color:inherit}.omp-manager button.omp-file-link:hover{text-decoration:underline}
  .omp-skill-content{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace}
  .omp-skills .omp-toolbar input{max-width:200px}.omp-manager .omp-back{display:none}
  @media(max-width:768px){.omp-page-header{padding:12px;gap:10px}.omp-page-content{padding:12px}.omp-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.omp-items,.omp-settings-grid{grid-template-columns:1fr}.omp-dialog{width:calc(100vw - 24px)}.omp-editor{padding:16px}.omp-manager .omp-toolbar input{max-width:none}.omp-runtime .omp-field{display:flex;align-items:stretch;gap:6px}.omp-skills-sidebar{width:100%;border:0}.omp-skill-detail{display:none;padding:12px}.omp-show-detail .omp-skills-sidebar{display:none}.omp-show-detail .omp-skill-detail{display:flex}.omp-manager .omp-back{display:inline-flex}.omp-skills .omp-toolbar{flex:1;justify-content:flex-end}.omp-skills .omp-toolbar input{width:100%;max-width:180px;flex-basis:120px}}
`

export async function mount(root, ctx) {
  const t = translations(ctx.locale || navigator.language)
  const sharedStyle = document.createElement('style'); sharedStyle.textContent = themeStyles; root.append(sharedStyle)
  // The public bridge supplies the accent but no on-accent color. Choose its
  // accessible foreground here, including after the host changes theme.
  const updateContrast = () => {
    const paint = document.createElement('canvas').getContext('2d')
    paint.fillStyle = getComputedStyle(root).getPropertyValue('--accent-primary').trim() || 'CanvasText'
    paint.fillRect(0, 0, 1, 1)
    const rgb = [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3).map(value => { const channel = value / 255; return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4 })
    const luminance = rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722
    root.style.setProperty('--omp-on-accent', (luminance + .05) / .05 >= 1.05 / (luminance + .05) ? '#000' : '#fff')
  }
  updateContrast()
  const appearance = new MutationObserver(updateContrast); appearance.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] })
  ctx.lifecycle.add(() => appearance.disconnect())
  return ctx.view === 'settings' ? mountSettings(root, ctx, t) : mountResources(root, ctx, t)
}


async function mountSettings(root, ctx, t) {
  function el(tag, text, className) {
    const node = document.createElement(tag)
    if (text) node.textContent = text
    if (className) node.className = className
    return node
  }
  function card(title, extra = '') {
    const node = el('section', '', ('omp-section ' + extra).trim())
    node.dataset.themeSurface = 'card'
    if (title) node.append(el('h2', title))
    return node
  }
  const container = el('section', '', 'omp-settings'), header = el('header', '', 'omp-page-header')
  const actions = el('div', '', 'omp-actions'), save = el('button', t.save, 'primary'), refresh = el('button', t.retry)
  actions.append(save, refresh); header.append(el('h1', t.title), actions)
  const runtime = card('', 'omp-runtime'), runtimeHeading = el('div', '', 'omp-runtime-heading')
  const manage = el('button', t.management)
  manage.onclick = () => ctx.ui.navigate('/studio/agents')
  runtimeHeading.append(el('h2', t.engine), manage)
  const location = el('code', '', 'omp-source-path')
  runtime.append(runtimeHeading, location)
  const native = card(t.native), model = el('output'), provider = el('output')
  for (const [label, value] of [[t.model, model], [t.provider, provider]]) {
    const field = el('div', '', 'omp-field')
    field.append(el('strong', label), value); native.append(field)
  }
  const advanced = card(t.configuration), label = el('label', '', 'omp-field'), editor = el('textarea')
  editor.dir = 'ltr'; editor.rows = 10; editor.spellcheck = false; editor.dataset.themeSurface = 'input'
  editor.setAttribute('aria-label', 'traecli.toml')
  label.append(el('strong', 'traecli.toml'), editor); advanced.append(label)
  const grid = el('div', '', 'omp-settings-grid'); grid.append(runtime, native, advanced)
  const body = el('div', '', 'omp-page-content'), message = el('p', '', 'omp-message')
  message.setAttribute('role', 'status'); message.setAttribute('aria-live', 'polite')
  body.append(el('p', t.intro), message, grid); container.append(header, body); root.append(container)

  let current, busy = false, disposed = false
  ctx.lifecycle.add(() => { disposed = true })
  async function sync(write = false) {
    if (busy || disposed) return
    busy = true
    refresh.disabled = save.disabled = editor.disabled = true
    container.setAttribute('aria-busy', 'true')
    try {
      const ref = { kind: 'settings', name: '' }
      if (write) await ctx.rpc.call('save-resource', { ...ref, revision: current.revision, enabled: true, content: editor.value })
      else if (current && current.content !== editor.value && !await ctx.ui.confirm(t.discard)) return
      if (disposed) return
      const doc = await ctx.rpc.call('read-resource', ref)
      if (disposed) return
      current = doc
      editor.value = doc.content; location.textContent = doc.path
      model.textContent = doc.model || t.cliDefault; provider.textContent = doc.modelProvider || t.cliDefault
      message.setAttribute('role', 'status'); message.textContent = write ? t.saved : ''
      if (write) ctx.ui.notify(t.saved, 'success')
    } catch (error) {
      if (!disposed) { message.setAttribute('role', 'alert'); message.textContent = error.message }
    } finally {
      busy = false
      if (!disposed) {
        container.setAttribute('aria-busy', 'false')
        refresh.disabled = false; save.disabled = editor.disabled = !current
      }
    }
  }
  refresh.onclick = () => sync(); save.onclick = () => sync(true)
  await sync()
}

async function mountResources(root, ctx, t) {
  const skills = ctx.view === 'skills'
  let disposed = false, busy = false, loaded = false, items = [], editing = null, selected = '', baseline = '', rawSkill = false
  ctx.lifecycle.add(() => { disposed = true })
  const el = (tag, value, className) => {
    const node = document.createElement(tag)
    if (value) node.textContent = value
    if (className) node.className = className
    return node
  }
  const button = (label, click) => {
    const node = el('button', label); node.type = 'button'; node.onclick = click; return node
  }
  const container = el('section', '', `omp-manager${skills ? ' omp-skills' : ''}`)
  const toolbar = el('div', '', 'omp-toolbar'), search = el('input')
  search.type = 'search'; search.placeholder = t.search; search.setAttribute('aria-label', t.search); search.dataset.themeSurface = 'input'
  const add = button(skills ? t.addSkill : t.addMcp, () => showEditor()); add.className = 'primary'
  const retry = button(t.refresh, () => operation(load))
  retry.className = 'quiet'
  toolbar.append(search)
  const header = el('header', '', 'omp-page-header'), headerActions = el('div', '', 'omp-buttons')
  headerActions.append(retry)
  if (skills) { headerActions.append(add); header.append(el('h1', t.skillsTitle), toolbar, headerActions) }
  else { toolbar.append(add); header.append(el('h1', t.mcpTitle), headerActions) }
  const body = el('div', '', 'omp-page-content')
  const sourcePath = el('code', '', 'omp-source-path'); sourcePath.setAttribute('aria-label', t.location)
  const stats = el('div', '', 'omp-stats')
  const total = el('strong', '0'), active = el('strong', '0'), stdio = el('strong', '0'), http = el('strong', '0')
  for (const [label, count] of [[t.total, total], [t.active, active], ['stdio', stdio], ['HTTP', http]]) {
    const card = el('div', '', `omp-stat${count === active ? ' active' : ''}`); card.dataset.themeSurface = 'card'; card.append(el('span', label), count); stats.append(card)
  }
  const message = el('p', t.loadingResources, 'omp-message'); message.setAttribute('role', 'status'); message.setAttribute('aria-live', 'polite')
  const list = el('div', '', 'omp-items')
  const detail = el('div', '', 'omp-skill-detail'); detail.setAttribute('aria-label', t.content)
  const sourceInfo = el('details', '', 'omp-source-info'); sourceInfo.append(el('summary', t.sources), el('p', skills ? t.skillsIntro : t.mcpIntro), sourcePath)
  const editor = el('form', '', 'omp-editor'); editor.hidden = true
  const dialog = el('dialog', '', 'omp-dialog'); dialog.setAttribute('aria-label', skills ? t.skillsTitle : t.mcpTitle)
  dialog.append(editor)
  ctx.lifecycle.add(() => dialog.close())
  const heading = el('h2'), fields = el('fieldset')
  const field = (label, help, area = false) => {
    const wrapper = el('label'), input = el(area ? 'textarea' : 'input')
    input.required = true; input.spellcheck = false; input.setAttribute('aria-label', label); input.dataset.themeSurface = 'input'
    wrapper.append(el('strong', label), input, el('p', help)); fields.append(wrapper); return input
  }
  const name = field(t.name, t.nameHelp); name.maxLength = skills ? 64 : 200
  const description = skills ? field(t.description, t.descriptionHelp) : null
  if (description) description.maxLength = 524288
  const content = field(skills ? t.content : t.mcpConfig, skills ? t.contentHelp : t.mcpHelp, true)
  content.maxLength = 524288
  if (skills) content.required = false
  const check = el('label', '', 'omp-check'), enabled = el('input'); enabled.type = 'checkbox'; enabled.setAttribute('aria-label', t.enabledLabel)
  check.append(enabled, el('span', t.enabledLabel)); fields.append(check)
  const actions = el('div', '', 'omp-buttons'), save = el('button', t.save); save.type = 'button'
  const values = () => JSON.stringify([name.value, description?.value, content.value, enabled.checked])
  const closeEditor = () => { editor.hidden = true; dialog.close(); editing = null; add.focus() }
  const cancelEdit = async () => {
    try {
      if (baseline !== values() && !await ctx.ui.confirm(t.discard)) return
      if (!disposed) closeEditor()
    } catch (error) { if (!disposed) setMessage(error.message, true) }
  }
  const cancel = button(t.cancel, cancelEdit)
  save.className = 'primary'
  dialog.oncancel = event => { event.preventDefault(); if (!busy) void cancelEdit() }
  const editorMessage = el('p', '', 'omp-message'); editorMessage.setAttribute('role', 'status')
  actions.append(cancel, save); editor.append(heading, fields, editorMessage, actions)
  const notice = el('p', '', 'omp-message'); notice.setAttribute('role', 'alert')
  if (skills) {
    const layout = el('div', '', 'omp-skills-layout'), sidebar = el('aside', '', 'omp-skills-sidebar')
    sidebar.setAttribute('aria-label', t.skillList); sidebar.append(message, notice, list, sourceInfo)
    layout.append(sidebar, detail); body.append(layout)
  } else body.append(message, notice, stats, toolbar, sourceInfo, list)
  container.append(header, body, dialog)
  root.append(container)
  const setMessage = (value, error = false) => {
    const target = dialog.open ? editorMessage : message
    target.textContent = value; target.setAttribute('role', error ? 'alert' : 'status')
  }
  function setBusy(value) {
    busy = value; fields.disabled = value; save.disabled = value; cancel.disabled = value
    container.setAttribute('aria-busy', String(value))
    search.disabled = value || !loaded; add.disabled = value || !loaded; retry.disabled = value
    for (const node of container.querySelectorAll('.omp-items button,.omp-skill-detail button')) node.disabled = value || node.dataset.readOnly === 'true'
  }
  async function load() {
    const kind = ctx.view
    const result = await ctx.rpc.call('list-resources', { kind })
    const next = [], warnings = []
    // Fetch individual documents within the host's RPC size limit.
    for (let i = 0; i < result.names.length && !disposed; i += 6) {
      const names = result.names.slice(i, i + 6)
      const docs = await Promise.allSettled(names.map(name => ctx.rpc.call('read-resource', { kind, name })))
      for (const [index, outcome] of docs.entries()) {
        const name = names[index]
        if (outcome.status === 'rejected') { warnings.push(name + ' · ' + outcome.reason.message); continue }
        const doc = outcome.value
        if (!doc.revision) continue
        const config = skills ? undefined : JSON.parse(doc.content)
        next.push({ ...doc, name, config })
      }
    }
    if (disposed) return
    items = next
    notice.textContent = warnings.join('\n')
    sourcePath.textContent = result.path
    total.textContent = String(items.length)
    active.textContent = String(items.filter(item => item.enabled).length)
    stdio.textContent = String(items.filter(item => item.config?.command).length)
    http.textContent = String(items.filter(item => item.config?.url).length)
    loaded = true; renderList()
  }
  async function operation(action, success = '') {
    if (busy) return
    setBusy(true); setMessage(loaded ? '' : t.loadingResources)
    try {
      await action()
      if (disposed) return
      setMessage(success)
      if (success) ctx.ui.notify(success, 'success')
    } catch (error) { if (!disposed) setMessage(error.message, true) }
    finally { if (!disposed) setBusy(false) }
  }
  async function showEditor(item = null, raw = false) {
    if (busy || disposed) return
    try {
      if (!editor.hidden && baseline !== values() && !await ctx.ui.confirm(t.discard)) return
    } catch (error) { if (!disposed) setMessage(error.message, true); return }
    if (disposed) return
    editing = item
    rawSkill = skills && (raw || Boolean(item && item.bodyStart === undefined))
    editorMessage.textContent = ''
    heading.textContent = `${item ? t.editTitle : t.newTitle} ${skills ? 'Skill' : 'MCP'} · ${t.global}`
    name.value = item?.name || ''; name.disabled = Boolean(item)
    if (description) {
      description.closest('label').hidden = rawSkill
      description.disabled = rawSkill
      description.value = item?.description || ''
      const label = content.closest('label')
      label.querySelector('strong').textContent = rawSkill ? 'SKILL.md' : t.content
      label.querySelector('p').hidden = rawSkill
      content.setAttribute('aria-label', rawSkill ? 'SKILL.md' : t.content)
    }
    content.value = skills ? item?.content.slice(rawSkill ? 0 : item.bodyStart) || '' : item?.content || JSON.stringify({ command: '', args: [] }, null, 2)
    enabled.checked = item?.enabled ?? true
    baseline = values(); editor.hidden = false
    if (!dialog.open) dialog.showModal()
    ;(item ? content : name).focus()
  }
  function resourceActions(item) {
    const actions = el('div', '', 'omp-buttons')
    const edit = button(t.edit, () => showEditor(item)); edit.className = 'quiet'; edit.setAttribute('aria-label', `${t.edit} ${item.name}`)
    const toggle = button(item.enabled ? t.disable : t.enable, () => operation(async () => {
      await ctx.rpc.call('save-resource', { kind: ctx.view, name: item.name, content: item.content, revision: item.revision, enabled: !item.enabled }); await load()
      if (editing && editing.name === item.name) closeEditor()
    }, t.savedResource)); toggle.className = 'omp-switch'; toggle.setAttribute('role', 'switch'); toggle.setAttribute('aria-checked', String(item.enabled)); toggle.setAttribute('aria-label', `${item.enabled ? t.disable : t.enable} ${item.name}`); toggle.textContent = ''
    const remove = button(t.remove, () => operation(async () => {
      if (!await ctx.ui.confirm(`${t.removeConfirm} (${item.name})`) || disposed) return
      await ctx.rpc.call('remove-resource', { kind: ctx.view, name: item.name, revision: item.revision }); await load()
      if (!disposed && editing && editing.name === item.name) closeEditor()
    })); remove.className = 'quiet danger'; remove.setAttribute('aria-label', `${t.remove} ${item.name}`)
    actions.append(edit, remove)
    if (item.readOnly) for (const node of [edit, toggle, remove]) { node.disabled = true; node.dataset.readOnly = 'true' }
    return { actions, toggle }
  }
  function renderDetail(item) {
    detail.replaceChildren()
    if (!item) { detail.append(el('p', t.selectSkill, 'omp-empty')); return }
    const heading = el('div', '', 'omp-detail-heading'), buttons = el('div', '', 'omp-buttons')
    const back = button(t.skillList, () => { container.classList.remove('omp-show-detail'); list.querySelector('[aria-pressed=true]')?.focus() }); back.className = 'omp-back quiet'
    const { actions, toggle } = resourceActions(item)
    buttons.append(actions, toggle); heading.append(back, el('h2', item.name), buttons)
    const badges = el('div', '', 'omp-badges'); badges.append(el('span', t.global, 'omp-badge'), el('span', item.enabled ? t.enabled : t.disabled, `omp-badge${item.enabled ? ' active' : ''}`))
    detail.append(heading, badges, el('p', item.description))
    if (item.path) detail.append(el('code', item.path, 'omp-source-path'))
    if (item.readOnly) detail.append(el('p', t.readOnly))
    const file = el('div', 'SKILL.md', 'omp-file-heading')
    if (!item.readOnly && item.bodyStart !== undefined) {
      const editFile = button('SKILL.md', () => showEditor(item, true))
      editFile.className = 'omp-file-link'
      editFile.title = t.editFile
      editFile.setAttribute('aria-label', t.editFile)
      file.replaceChildren(editFile)
    }
    detail.append(file, el('pre', item.content.slice(item.bodyStart ?? 0), 'omp-skill-content'))
  }
  function renderList() {
    list.replaceChildren()
    const query = search.value.trim().toLocaleLowerCase()
    const filtered = items.filter(item => [item.name, item.description, item.config?.command, item.config?.url, ...(Array.isArray(item.config?.args) ? item.config.args : [])].filter(Boolean).join(' ').toLocaleLowerCase().includes(query))
      .sort((a, b) => a.name.localeCompare(b.name))
    if (!filtered.length) {
      list.append(el('p', items.length ? t.noMatches : skills ? t.emptySkills : t.emptyMcp, 'omp-empty'))
      if (skills) { container.classList.remove('omp-show-detail'); renderDetail(null) }
      return
    }
    if (skills) {
      if (!filtered.some(item => item.name === selected)) selected = filtered[0].name
      list.append(el('h2', `${t.global} · ${filtered.length}`, 'omp-skill-group'))
      for (const item of filtered) {
        const row = el('article'), summary = el('span', '', 'omp-summary')
        summary.append(el('strong', item.name), el('small', item.description))
        const select = button('', () => {
          selected = item.name; container.classList.add('omp-show-detail'); renderList()
          // Keep keyboard focus when replacing the selected list row.
          const target = matchMedia('(max-width:768px)').matches ? detail.querySelector('.omp-back') : list.querySelector('[aria-pressed=true]')
          target?.focus()
        })
        select.className = 'omp-skill-select'; select.setAttribute('aria-pressed', String(selected === item.name))
        select.append(summary, el('span', '', `omp-skill-dot${item.enabled ? ' active' : ''}`)); select.setAttribute('title', `${item.description} · ${item.enabled ? t.enabled : t.disabled}${item.readOnly ? ' · ' + t.readOnly : ''}`)
        select.setAttribute('aria-label', `${item.name} · ${t.global}`)
        row.append(select); list.append(row)
      }
      renderDetail(filtered.find(item => item.name === selected)); return
    }
    for (const item of filtered) {
      const row = el('article', '', 'omp-row'), summary = el('div', '', 'omp-summary'), title = el('strong', item.name)
      row.dataset.themeSurface = 'card'
      const heading = el('div', '', 'omp-row-heading'), badges = el('div', '', 'omp-badges')
      badges.append(el('span', item.config.type || (item.config.url ? 'http' : 'stdio'), 'omp-badge'), el('span', t.global, 'omp-badge'), el('span', item.enabled ? t.enabled : t.disabled, `omp-badge${item.enabled ? ' active' : ''}`))
      heading.append(title, badges); summary.append(heading, el('p', item.config.command || item.config.url || 'MCP'))
      if (item.path) summary.append(el('code', item.path, 'omp-source-path'))
      if (item.readOnly) summary.append(el('p', t.readOnly))
      const { actions, toggle } = resourceActions(item), footer = el('div', '', 'omp-row-footer')
      footer.append(actions, toggle); row.append(summary, footer); list.append(row)
    }
  }
  search.oninput = renderList
  const saveResource = event => {
    event?.preventDefault()
    if (busy || !editor.reportValidity()) return
    void operation(async () => {
      const input = { kind: ctx.view, name: name.value.trim(), enabled: enabled.checked,
        revision: editing?.revision || '', content: content.value }
      if (skills && !rawSkill) input.description = description.value
      if (!editing && items.some(item => item.name === input.name)) throw new Error(t.duplicate)
      await ctx.rpc.call('save-resource', input)
      if (!disposed) { closeEditor(); await load() }
    }, t.savedResource)
  }
  // Studio permits scripts but blocks native form submission in plugin frames.
  save.onclick = saveResource
  editor.onsubmit = saveResource
  editor.onkeydown = event => {
    if (event.key === 'Enter' && !event.isComposing && event.target.tagName === 'INPUT' && event.target.type !== 'checkbox') {
      event.preventDefault()
      save.click()
    }
  }
  await operation(load)
}
