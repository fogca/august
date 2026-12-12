// End User Licence Agreement content — Paradise Type.
// Structured as one Article-numbered mini-agreement per licence sold on
// /buy. Since 2026-12-11 that is a single licence, realigned to the /buy
// purchase flow (the source of truth for the licence model, the user's
// decision): one licence per company size (SS through XL; Custom above
// 100 people is quoted individually), desktop use included, every other use
// (Logo, Web, Social, YouTube, App, Game, Book, Broadcast) an add-on listed on
// the Sales Receipt, and subcontractors a share of the licence's price — see
// $lib/data/pricing.ts. The former Individual and Project licences, which
// /buy no longer sells, were removed. Layout/structure reference: a
// screenshot of another foundry's EULA (sidebar nav + numbered Articles).
// Prose tone reference: increments.cc (plain, practical, not dense
// boilerplate).
//
// ⚠️ This is drafted content, not reviewed by a lawyer. Several clauses
// (liability cap, warranty disclaimer, cure periods, "no derivative
// typeface" restriction, the Organisation-Size definition, the add-on and
// subcontractor mechanics) were added by standard font-industry convention
// or from the business logic discussed rather than confirmed against
// Paradise Type's actual policy — flagged below as `flagsForReview`.
// Recommend a lawyer's pass before treating this as final, especially the
// liability/warranty articles and anything touching Japan's Consumer
// Contract Act / APPI.

export interface EulaArticle {
	number: number;
	title: string;
	clauses: string[];
	/** Japanese reference translation (2026-12-11) — the English governs. */
	ja: { title: string; clauses: string[] };
}

export interface EulaSection {
	id: string;
	navLabel: string;
	heading: string;
	intro: string;
	/** Japanese reference translation (2026-12-11) — the English governs.
	 *  Each article carries its own `ja`. */
	ja: { navLabel: string; heading: string; intro: string };
	articles: EulaArticle[];
	flagsForReview: string[];
}

export const EULA_SECTIONS: EulaSection[] = [
	{
		id: 'licence',
		navLabel: 'Licence',
		heading: 'End User Licence Agreement (SS through XL)',
		intro:
			'This Agreement covers the Paradise Type licence sold on our website — one licence ' +
			'per organisation, priced by company size, at every tier from SS through XL (see ' +
			'your Sales Receipt for the tier you hold; organisations of more than 100 people are ' +
			'quoted individually as Custom, see Article 2.7). Every licence covers desktop use. ' +
			'Logo, web, social media, YouTube, app, game, e-book and broadcast use are Add-ons, ' +
			'each covered only if it is listed on your Sales Receipt. The licence covers your ' +
			"organisation's own use across as many projects as you like — it does not extend to " +
			"a client's separate company.",
		ja: {
			navLabel: 'ライセンス',
			heading: 'エンドユーザー使用許諾契約（SS〜XL）',
			intro:
				'本契約は、当社ウェブサイトで販売するParadise Typeのライセンスに適用される。' +
				'ライセンスは組織ごとに1つとし、価格は会社の規模によって決まる。本契約は、SSからXLまでのすべてのティアに適用される' +
				'（ライセンシーが保有するティアは購入証明書を参照のこと。100名を超える組織は、Customとして個別に見積もる。第2条第7項参照）。' +
				'すべてのライセンスには、デスクトップでの使用が含まれる。ロゴ、ウェブ、ソーシャルメディア、YouTube、アプリ、ゲーム、' +
				'電子書籍および放送での使用はアドオンとし、それぞれ購入証明書に記載されている場合に限り許諾の対象となる。' +
				'本ライセンスは、プロジェクトの数を問わずライセンシーの組織自身による使用を対象とし、クライアントである別会社には及ばない。'
		},
		articles: [
			{
				number: 1,
				title: 'Definitions',
				clauses: [
					'"Licensor", "we", "us", or "Paradise Type" means Mirai Service Co., Ltd., a company registered in Japan and trading as Paradise Type.',
					'"Licensee" or "you" means the company or person named on the Sales Receipt.',
					'"Fonts" means the Paradise Type font software covered by your Sales Receipt — OpenType and TrueType files for desktop use, and WOFF2 files where your licence includes the Web Add-on.',
					'"Organisation Size" means the total number of people who work for Licensee, full-time or part-time — the whole organisation, not only the people who use the Fonts.',
					'"Licensed Tier" means the tier named on your Sales Receipt (SS, S, M, L, or XL) and its associated Organisation Size ceiling.',
					'"Add-on" means a use beyond desktop use that you selected at checkout and that is listed on your Sales Receipt — Logo, Web, Social, YouTube, App, Game, Book, or Broadcast — at the volume shown there (for example, a number of logos, monthly page views, accounts, or channels).',
					'"Subcontractor" means a freelancer or production partner outside Licensee, such as a printer, who uses the Fonts to produce Licensee\'s work, up to the number listed on your Sales Receipt.',
					'"Sales Receipt" means the order confirmation we issue at checkout, recording your Licensed Tier, Add-ons, number of Subcontractors, price paid, and date — it is the master record of what you are licensed for.'
				],
				ja: {
					title: '定義',
					clauses: [
						'「ライセンサー」、「当社」または「Paradise Type」とは、日本において登記された会社であり、Paradise Typeの屋号で事業を行うMirai Service Co., Ltd.をいう。',
						'「ライセンシー」とは、購入証明書に記載された会社または個人をいう。',
						'「本書体ソフトウェア」とは、購入証明書の対象となるParadise Typeのフォントソフトウェアをいい、デスクトップ用のOpenTypeファイルおよびTrueTypeファイル、ならびにライセンスにWebアドオンが含まれる場合のWOFF2ファイルがこれにあたる。',
						'「組織規模」とは、フルタイム・パートタイムを問わず、ライセンシーのために働く者の総数をいう。本書体ソフトウェアを使用する者に限らず、組織全体の人数とする。',
						'「ライセンスティア」とは、購入証明書に記載されたティア（SS、S、M、LまたはXL）、およびこれに対応する組織規模の上限をいう。',
						'「アドオン」とは、デスクトップでの使用以外の用途で、ライセンシーが購入手続きの際に選択し、購入証明書に記載されたもの（Logo、Web、Social、YouTube、App、Game、BookまたはBroadcast）をいい、購入証明書に記載された数量（ロゴの数、月間ページビュー数、アカウント数、チャンネル数など）を上限とする。',
						'「外部委託先」とは、印刷会社など、ライセンシーの外部にあって本書体ソフトウェアを使用してライセンシーの制作物を制作するフリーランスまたは制作パートナーをいい、購入証明書に記載された数を上限とする。',
						'「購入証明書」（Sales Receipt）とは、購入手続きの際に当社が発行する注文確認書をいい、ライセンスティア、アドオン、外部委託先の数、支払金額および日付を記録する。購入証明書は、ライセンシーが許諾を受けている内容を示す基本の記録とする。'
					]
				}
			},
			{
				number: 2,
				title: 'Formation of Agreement & Scope of Licensed Usage',
				clauses: [
					'This Agreement forms the moment your payment is processed through Stripe and we issue you a Sales Receipt.',
					'It is a one-time purchase, not a subscription: once paid, your licence has no expiry date or renewal fee.',
					"It is a non-exclusive, non-transferable licence granted to Licensee only — it doesn't carry over to a different company if Licensee is sold, merged, or restructured, and it can't be resold or handed off without our written consent.",
					'Every licence covers desktop use: installing the Fonts on computers used for Licensee\'s work to design and produce ordinary design work — print, packaging, signage, presentations, PDFs, and exported images — across as many of your own projects as you like, within your Licensed Tier.',
					'Any other use — a logo or wordmark, websites, social media, YouTube, apps or server software, games, e-books, and film, television, streaming, or paid advertising — is covered only by the matching Add-on, at the volume listed on your Sales Receipt.',
					"If your Organisation Size grows past your Licensed Tier's ceiling, you'll need to upgrade to a tier that covers your new headcount within 30 days. Use beyond the volume of an Add-on is not covered until the licence is extended.",
					'Organisations larger than the XL tier (more than 100 people) are not self-serve — contact us for a Custom quote.'
				],
				ja: {
					title: '契約の成立および許諾の範囲',
					clauses: [
						'本契約は、Stripeを通じてライセンシーの支払いが処理され、当社が購入証明書を発行した時点で成立する。',
						'本ライセンスは買い切りであり、サブスクリプションではない。支払い後、本ライセンスに有効期限はなく、更新料も発生しない。',
						'本ライセンスは、ライセンシーのみに許諾される非独占的かつ譲渡不能のライセンスである。ライセンシーが売却、合併または組織再編された場合でも別会社に引き継がれることはなく、当社の書面による同意なく転売または譲渡することはできない。',
						'すべてのライセンスには、デスクトップでの使用が含まれる。すなわち、ライセンシーの業務に使用するコンピューターに本書体ソフトウェアをインストールし、印刷物、パッケージ、サイン、プレゼンテーション資料、PDF、書き出した画像などの通常のデザイン制作物をデザイン・制作することを、ライセンスティアの範囲内で、ライセンシー自身のプロジェクトの数を問わず行うことができる。',
						'その他の用途（ロゴまたはワードマーク、ウェブサイト、ソーシャルメディア、YouTube、アプリまたはサーバーソフトウェア、ゲーム、電子書籍、ならびに映画、テレビ、配信または有料広告）は、対応するアドオンによってのみ、購入証明書に記載された数量の範囲で許諾される。',
						'ライセンシーの組織規模がライセンスティアの上限を超えた場合、ライセンシーは30日以内に、新しい人数に対応するティアへアップグレードしなければならない。アドオンの数量を超える使用は、ライセンスを拡張するまで許諾の対象とならない。',
						'XLティアを超える組織（100名超）は、ウェブサイトでの購入の対象外とする。Customの見積もりについては当社に問い合わせるものとする。'
					]
				}
			},
			{
				number: 3,
				title: 'Permitted Use',
				clauses: [
					"Each person who works for Licensee may install the Fonts on any devices they use for Licensee's work.",
					'You may use the Fonts to design and produce static artwork and documents — print, packaging, signage, presentations, PDFs, and exported images.',
					'With the Logo Add-on, you may use the Fonts in, or draw from them, the number of your own logos or wordmarks listed on your Sales Receipt.',
					'With the Web Add-on, you may self-host the supplied WOFF2 files on your own server or a CDN you control, and load them with @font-face on the website domains registered to your licence, up to the monthly page views listed on your Sales Receipt.',
					'With the Social or YouTube Add-on, you may use the Fonts in your social media posts and profiles, or in your YouTube thumbnails, titles, and video captions, on the number of accounts or channels listed on your Sales Receipt.',
					'With the App Add-on, you may embed the Fonts in an app, or in software that sets text on a server; with the Game Add-on, in a game; with the Book Add-on, in an e-book. Printed books are desktop use and need no Add-on.',
					'With the Broadcast Add-on, you may use the Fonts in film, television, streaming, and paid advertising.',
					'You may give the Fonts to the number of Subcontractors listed on your Sales Receipt, for producing your work only; they must not keep or reuse the font files afterwards.',
					"You may deliver finished output — flattened files, compiled apps, rendered video, a live website — to clients, printers, app stores, CDNs, and the public; it's the output that travels, not the font software itself."
				],
				ja: {
					title: '許諾される使用',
					clauses: [
						'ライセンシーのために働く者は、それぞれ、ライセンシーの業務に使用するあらゆる端末に本書体ソフトウェアをインストールすることができる。',
						'ライセンシーは、本書体ソフトウェアを使用して、印刷物、パッケージ、サイン、プレゼンテーション資料、PDF、書き出した画像などの静的なアートワークおよび文書をデザイン・制作することができる。',
						'Logoアドオンがある場合、ライセンシーは、購入証明書に記載された数の自社のロゴまたはワードマークに本書体ソフトウェアを使用し、または本書体ソフトウェアをもとに描画することができる。',
						'Webアドオンがある場合、ライセンシーは、提供されたWOFF2ファイルを自社のサーバーまたは自ら管理するCDNでセルフホストし、ライセンスに登録されたウェブサイトのドメインにおいて@font-faceで読み込むことができる。ただし、購入証明書に記載された月間ページビュー数を上限とする。',
						'SocialアドオンまたはYouTubeアドオンがある場合、ライセンシーは、購入証明書に記載された数のアカウントまたはチャンネルにおいて、ソーシャルメディアの投稿およびプロフィール、またはYouTubeのサムネイル、タイトルおよび動画内の字幕に本書体ソフトウェアを使用することができる。',
						'Appアドオンがある場合、ライセンシーは、本書体ソフトウェアをアプリ、またはサーバー上で文字を組むソフトウェアに組み込むことができる。Gameアドオンがある場合はゲームに、Bookアドオンがある場合は電子書籍に組み込むことができる。紙の書籍はデスクトップでの使用にあたり、アドオンを必要としない。',
						'Broadcastアドオンがある場合、ライセンシーは、映画、テレビ、配信および有料広告に本書体ソフトウェアを使用することができる。',
						'ライセンシーは、購入証明書に記載された数の外部委託先に対し、ライセンシーの制作物を制作する目的に限り、本書体ソフトウェアを提供することができる。外部委託先は、制作後にフォントファイルを保持または再利用してはならない。',
						'ライセンシーは、完成した成果物（フラット化したファイル、コンパイル済みのアプリ、レンダリング済みの映像、公開中のウェブサイトなど）を、クライアント、印刷会社、アプリストア、CDNおよび一般に提供することができる。提供されるのは成果物であり、フォントソフトウェアそのものではない。'
					]
				}
			},
			{
				number: 4,
				title: 'Restrictions & Prohibited Use',
				clauses: [
					"Don't use the Fonts once Licensee's Organisation Size is larger than your Licensed Tier covers, without first upgrading.",
					"Don't use the Fonts for a use listed in Article 2.5 unless the matching Add-on is on your Sales Receipt, or beyond the volume listed there.",
					"Don't share, distribute, sell, rent, sublicense, or otherwise make the font software files available to anyone outside Licensee — including uploading them to a public repository, an open shared drive, or handing them to a freelancer or agency — other than the Subcontractors listed on your Sales Receipt.",
					"Don't use this licence to cover a client's separate legal entity — a client who needs to hold their own rights to the Fonts (for example, to use them in-house after your engagement ends) needs its own licence, not a sublicence of yours.",
					"Don't modify the font software to build and redistribute a derivative typeface, and don't claim authorship of the font design itself.",
					"Don't use the Fonts to produce a logo, wordmark, or graphic that is itself sold or licensed on as a font or lettering product."
				],
				ja: {
					title: '制限事項および禁止事項',
					clauses: [
						'ライセンシーの組織規模がライセンスティアの対象範囲を超えた場合、事前にアップグレードすることなく本書体ソフトウェアを使用してはならない。',
						'対応するアドオンが購入証明書に記載されていない限り、第2条第5項に定める用途に本書体ソフトウェアを使用してはならない。また、購入証明書に記載された数量を超えて使用してはならない。',
						'購入証明書に記載された外部委託先を除き、フォントソフトウェアのファイルをライセンシー以外の者に共有、頒布、販売、貸与もしくは再許諾し、またはその他の方法で利用可能にしてはならない。公開リポジトリや誰でもアクセスできる共有ドライブへのアップロード、フリーランスや代理店への受け渡しもこれに含まれる。',
						'本ライセンスを、クライアントである別法人のために用いてはならない。本書体ソフトウェアに対する独自の権利を必要とするクライアント（たとえば、ライセンシーとの業務の終了後に社内で使用する場合）は、ライセンシーのライセンスの再許諾ではなく、自らのライセンスを取得する必要がある。',
						'フォントソフトウェアを改変して派生書体を作成し、再頒布してはならない。また、書体デザインそのものの著作者であると主張してはならない。',
						'本書体ソフトウェアを使用して、それ自体がフォントまたはレタリング製品として販売またはライセンスされるロゴ、ワードマークまたはグラフィックを制作してはならない。'
					]
				}
			},
			{
				number: 5,
				title: 'Term & Termination',
				clauses: [
					"Your licence is perpetual: once your Sales Receipt is issued, your right to use the Fonts within your Licensed Tier and Add-ons doesn't expire.",
					"We may terminate this Agreement if you materially breach it — for example, exceeding your Organisation Size without upgrading, using the Fonts beyond your Add-ons, or distributing the font files — and don't correct it within a reasonable time after we notify you.",
					'If this Agreement is terminated for breach, you must stop using the Fonts and delete all copies from your systems and devices.',
					"Termination doesn't entitle you to a refund of fees already paid."
				],
				ja: {
					title: '契約期間および解除',
					clauses: [
						'本ライセンスは永続的なものである。購入証明書の発行後、ライセンスティアおよびアドオンの範囲内で本書体ソフトウェアを使用する権利に期限はない。',
						'ライセンシーが本契約に重大な違反をし（たとえば、アップグレードせずに組織規模の上限を超えること、アドオンの範囲を超えて本書体ソフトウェアを使用すること、フォントファイルを頒布することなど）、当社からの通知後、合理的な期間内にこれを是正しない場合、当社は本契約を解除することができる。',
						'違反により本契約が解除された場合、ライセンシーは本書体ソフトウェアの使用を中止し、システムおよび端末からすべての複製を削除しなければならない。',
						'本契約が解除された場合でも、ライセンシーは支払済みの料金の返金を受けることはできない。'
					]
				}
			},
			{
				number: 6,
				title: 'Warranty & Liability',
				clauses: [
					"The Fonts are provided \"as is\" — we don't guarantee they'll be error-free or fit for every use.",
					'We warrant that we have the right to license the Fonts to you under this Agreement.',
					'To the extent permitted by law, our total liability arising from this Agreement is capped at the amount you actually paid for the licence, as shown on your Sales Receipt.',
					"We aren't liable for indirect, incidental, or consequential losses, including lost profits or lost work, arising from your use of the Fonts."
				],
				ja: {
					title: '保証および責任',
					clauses: [
						'本書体ソフトウェアは「現状のまま」提供される。当社は、本書体ソフトウェアに誤りがないこと、またはあらゆる用途に適合することを保証しない。',
						'当社は、本契約に基づき本書体ソフトウェアをライセンシーに許諾する権利を有することを保証する。',
						'法令で認められる範囲において、本契約に起因する当社の責任の総額は、購入証明書に記載された、ライセンシーが本ライセンスに対して実際に支払った金額を上限とする。',
						'当社は、本書体ソフトウェアの使用に起因する間接的、付随的または結果的な損害（逸失利益および作業内容の喪失を含む）について責任を負わない。'
					]
				}
			},
			{
				number: 7,
				title: 'Governing Law & Contact',
				clauses: [
					'This Agreement is governed by the laws of Japan.',
					'Licensor is Mirai Service Co., Ltd. (trading as Paradise Type), 1-16 Hinokuchi-cho, Nishi-ku, Nagoya, Aichi 451-0034, Japan.',
					'For licensing questions, including upgrades, further Add-ons, or a Custom quote, contact us through the contact form on our website.',
					'We may update this Agreement from time to time; the version in effect on the date of your Sales Receipt governs your licence.'
				],
				ja: {
					title: '準拠法および連絡先',
					clauses: [
						'本契約は日本法に準拠する。',
						// TODO(owner): check the Japanese address (樋の口町, read from "Hinokuchi-cho").
						'ライセンサーは、Mirai Service Co., Ltd.（屋号：Paradise Type、〒451-0034 愛知県名古屋市西区樋の口町1-16）である。',
						'アップグレード、アドオンの追加、Customの見積もりなど、ライセンスに関するお問い合わせは、当社ウェブサイトのお問い合わせフォームから行うものとする。',
						'当社は本契約を随時改定することがある。ライセンシーのライセンスには、購入証明書の日付時点で有効な版が適用される。'
					]
				}
			}
		],
		flagsForReview: [
			'Realigned to the /buy purchase model on 2026-12-11 (one licence per company size, SS through XL, Custom above 100; desktop use included; Logo, Web, Social, YouTube, App, Game, Book and Broadcast as Add-ons; Subcontractors as a share of the price; the Individual and Project licences removed). The rewritten Articles 1–5 have not been reviewed by a lawyer — have them reviewed before the sale opens.',
			"Article 2.6's 30-day upgrade grace period is a convention (matching common industry practice, including the reference EULA reviewed during pricing research), not confirmed as Paradise Type's official policy — decide and state a number explicitly.",
			'"Organisation Size" (Article 1.4) now follows /buy ("the size of the whole licensing company, not only the people who use the fonts"). Freelancers working on the licensee\'s behalf are no longer counted in it; they are Subcontractors (Article 1.7) — confirm this is the intended measurement.',
			"Article 3.8 (Subcontractors must not keep or reuse the font files) is carried over from the former Project License's printer clause — confirm it.",
			"Article 4.4 (a client's separate entity needs its own licence) replaces the reference to the former Project License; /buy has no way to buy on a client's behalf, so agency/client work goes through the client's own licence or a Custom quote — confirm this is intended.",
			'Where Desktop (exported images) ends and the Social / YouTube Add-ons begin is not spelled out beyond "your posts and profiles" — worth a sentence if it causes questions.',
			'Article 4.5/4.6 (no derivative typeface, no logo-resale-as-font) carried over from the original Desktop-licence draft by convention — confirm they match how Paradise Type wants client logo work treated.',
			"Liability cap and termination clauses (Articles 5–6) are real legal disclaimers — recommend a lawyer's review pass, particularly the liability cap, the undefined 'reasonable time to cure', and Japan's Consumer Contract Act / APPI.",
			'No specific court/venue is named for disputes (only "governed by the laws of Japan") — add one (e.g. Nagoya District Court) if a named jurisdiction is wanted.',
			'Naming (2026-12-13: a €500 Add-on that lets the Licensee call a typeface by its own company name) and Third Party & Clients (replacing the per-count Subcontractors Add-on on /buy) are not yet reflected in the Articles: Naming needs a clause on what renaming covers (name only, files unchanged) and on how it sits with Articles 4.5/4.6 (no derivative typeface) — for the lawyer review.',
			'Tiers renamed on 2026-12-12 (SS Solo & Student 1 person, S up to 5, M up to 10, L up to 50, XL up to 100; Custom above 100 is a quote; Firm removed). Articles 1.x and 2.7 and the heading were reworded to match; the lawyer review above should cover them.'
		]
	}
];
