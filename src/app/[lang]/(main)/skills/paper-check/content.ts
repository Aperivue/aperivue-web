import { GUIDELINE_COUNT } from "@/lib/seo";

export const REPO = "Aperivue/medsci-skills";
export const PLUGINS_URL = "https://claude.ai/customize/plugins";
export const PRIVACY_URL = "https://claude.ai/settings/data-privacy-controls";
export const SAMPLE_REPORT_URL =
  "https://github.com/Aperivue/medsci-skills/blob/v6.9.0/demo/03_nhanes_obesity/qc/reporting_checklist.md";

/**
 * Entry page for researchers who search for the task ("check my paper with AI") and do not know
 * Claude Code or skills. Keep product terms out of it until the step that needs them.
 *
 * The sample rows are copied from the demo's own report (SAMPLE_REPORT_URL), shortened.
 * The reference check is listed as "on your computer" because the verify-refs script needs PubMed
 * and CrossRef, and Claude in the browser reaches only package registries by default.
 */
const ko = {
  metaTitle: "의학 논문 AI 점검: 보고지침, 참고문헌, 숫자 확인",
  metaDescription:
    "투고 전 의학 논문 원고를 AI로 점검하는 방법입니다. STROBE, CONSORT, PRISMA 같은 보고지침에서 빠진 항목, 존재하지 않는 참고문헌, 서로 맞지 않는 숫자를 찾습니다. 코딩 없이 브라우저에서 보고지침 점검부터 시작하는 순서를 안내합니다.",
  h1: "투고 전에 의학 논문 원고를 AI로 점검하기",
  lead: "보고지침에서 빠진 항목, 실제로 없는 참고문헌, 서로 맞지 않는 숫자를 심사자보다 먼저 찾아보세요. MedSci Skills는 영상의학과 의사가 만든 무료 오픈소스 도구이고, AI 서비스인 Claude에 추가해서 씁니다. 첫 단계인 보고지침 점검은 프로그램 설치 없이 브라우저에서 할 수 있습니다.",
  startCta: "첫 점검 따라 하기",
  checksTitle: "원고에서 확인하는 것",
  checks: [
    {
      title: "보고지침",
      body: `STROBE, CONSORT, STARD, PRISMA, TRIPOD+AI를 비롯한 보고지침과 비뚤림 위험 평가 도구 ${GUIDELINE_COUNT}종 가운데 연구 유형에 맞는 것을 골라, 항목마다 충족, 일부 충족, 누락, 해당 없음으로 표시합니다.`,
    },
    {
      title: "참고문헌",
      body: "PubMed, CrossRef, OpenAlex에서 하나씩 찾아 실제로 있는 논문인지, 저자가 맞는지 확인합니다. ChatGPT 같은 AI가 지어낸 참고문헌을 거를 때 씁니다. 그 논문이 내 문장을 뒷받침하는지는 직접 읽고 판단해야 합니다. 이 기능은 컴퓨터에 설치해서 씁니다.",
    },
    {
      title: "숫자",
      body: "대상자 수와 제외 인원, 표의 백분율, 발생률처럼 다시 계산할 수 있는 값을 계산해 본문과 맞춰 봅니다.",
    },
    {
      title: "심사자의 눈",
      body: "심사자가 지적할 만한 점을 Major와 Minor로 나누고 고칠 방법을 제안합니다.",
    },
  ],
  sampleTitle: "결과는 이렇게 나옵니다",
  sampleDesc:
    "미국 공개 건강조사(NHANES) 자료로 만든 예제 원고를 STROBE로 점검한 결과의 일부입니다. 원고도 이 도구로 만든 시연용이며, 영문 결과를 줄여 옮겼습니다.",
  sampleHead: ["STROBE 항목", "판정", "이유"],
  sampleRows: [
    ["10. 연구 규모", "누락", "대상자 수를 정한 근거가 없음"],
    ["12c. 결측값 처리", "일부 충족", "결측이 있는 대상자를 제외했지만 complete-case 분석이라고 밝히지 않음"],
    ["16a. 주요 결과", "일부 충족", "보정한 odds ratio만 있고 보정 전 값이 없음"],
    ["13b. 제외 사유", "충족", "단계마다 제외한 이유를 적음(나이, BMI 결측, 당뇨 상태 불명)"],
  ],
  sampleLink: "전체 점검표 보기 (영문)",
  needTitle: "준비물",
  needs: [
    "Claude 계정. 무료 계정으로도 시작할 수 있지만 사용량 한도가 있어, 긴 원고는 중간에 멈출 수 있습니다.",
    "점검할 원고 파일(Word 또는 PDF).",
    "환자를 알아볼 수 있는 정보가 없는지 확인. 이름, 등록번호, 생년월일, 얼굴이나 환자 정보가 보이는 영상은 올리기 전에 지우세요.",
  ],
  stepsTitle: "브라우저에서 첫 점검 하기",
  stepsDesc:
    "보고지침 점검부터 해 봅니다. 메뉴 이름은 2026년 12월 영어 화면 안내 기준이고, 병원이나 학교에서 받은 계정은 관리자가 추가를 막아 두었을 수 있습니다.",
  steps: [
    {
      title: "Claude에 로그인합니다",
      body: "claude.ai에서 가입하거나 로그인합니다. Settings의 Capabilities에서 “Code execution and file creation”(또는 “Create and edit files”)이 켜져 있는지 확인합니다.",
    },
    {
      title: "MedSci Skills를 불러옵니다",
      body: "아래 링크로 Plugins 화면을 열고 Add, Add marketplace, Add from a repository를 차례로 누른 뒤, 이 주소를 붙여 넣습니다.",
      copy: REPO,
      link: { label: "Claude의 Plugins 화면 열기", href: PLUGINS_URL },
    },
    {
      title: "점검 도구를 추가합니다",
      body: "목록에서 “MedSci Review & Compliance”를 골라 Add를 누릅니다. 보고지침 점검과 심사자 시선 검토가 들어 있습니다.",
    },
    {
      title: "새 대화에 원고를 올리고 부탁합니다",
      body: "원고 파일을 첨부하고 아래처럼 적습니다. STROBE 자리에는 내 연구에 맞는 지침을 넣고, 모르겠으면 “맞는 보고지침을 골라서”라고 쓰면 됩니다.",
      copy: "check-reporting 스킬로 이 원고를 STROBE 기준에 맞춰 항목별로 점검해 줘. 빠진 항목부터 한국어로 알려 줘.",
    },
  ],
  stepsNote:
    "일반적인 답변만 나온다면 입력창에 /를 치고 목록에서 check-reporting을 직접 고르세요. 점검표 파일은 영어로 만들어질 수 있습니다. 숫자와 심사자 관점의 점검은 같은 방법으로 “self-review 스킬로 이 원고의 숫자를 확인하고, 심사자가 지적할 만한 점을 알려 줘”라고 부탁하면 됩니다.",
  moreTitle: "참고문헌 확인과 통계는 설치가 필요합니다",
  moreBody:
    "MedSci Skills의 참고문헌 확인은 PubMed와 CrossRef에 접속해야 하는데, 브라우저의 Claude에서는 기본 설정으로 이 접속이 막혀 있습니다. 참고문헌 확인, 통계 분석, 그림까지 쓰려면 전체 스킬을 컴퓨터에 설치하고 Claude 데스크톱 앱의 Code 탭에서 쓰세요. 이때는 Claude 유료 요금제가 필요합니다. 설치 파일을 더블클릭하는 방법이 있어 터미널을 몰라도 됩니다. 설치한 뒤에는 같은 스킬이 두 번 보이지 않도록 앞에서 추가한 플러그인을 꺼 두세요.",
  moreLinks: { install: "설치 안내", skills: "상황별로 쓸 수 있는 스킬", example: "숫자와 참고문헌 오류를 찾은 예" },
  careTitle: "쓰기 전에 알아 둘 것",
  cares: [
    {
      title: "원고는 AI 회사의 서버로 전송됩니다",
      body: "개인 요금제에서는 대화가 모델 학습에 쓰일 수 있으므로, Claude의 Privacy 설정에서 “Help Improve our AI models”를 끌 수 있습니다. 공동저자의 동의와 소속 기관의 규정도 확인하세요. 심사를 맡은 다른 사람의 원고는 저널이 허락하지 않는 한 올리지 마세요.",
      link: { label: "Claude Privacy 설정 열기", href: PRIVACY_URL },
    },
    {
      title: "틀린 경고도 나오고, 놓치는 오류도 있습니다",
      body: "경고마다 원고와 원자료를 보고 맞는지 판단하세요. 같은 원고라도 점검할 때마다 판정이 조금씩 다를 수 있습니다. 아무것도 나오지 않았다고 해서 원고가 맞다는 뜻은 아닙니다.",
    },
    {
      title: "저널에 내는 체크리스트는 따로 작성합니다",
      body: "점검표는 원고를 고칠 때 쓰는 작업용입니다. AI 사용을 어떻게 밝혀야 하는지도 투고할 저널의 규정을 확인하세요.",
    },
    {
      title: "진료용 도구가 아닙니다",
      body: "논문과 연구 작업만 돕습니다. 진단이나 치료 결정에 쓰지 마세요.",
    },
  ],
};

const en: typeof ko = {
  metaTitle: "Check a Medical Paper with AI Before You Submit",
  metaDescription:
    "How to check a medical manuscript with AI before submission: missing STROBE, CONSORT or PRISMA items, references that do not exist, and numbers that do not add up. Start with a reporting-guideline check in the browser, with no coding.",
  h1: "Check your medical paper with AI before you submit",
  lead: "Find missing reporting-guideline items, references that do not exist and numbers that do not add up before a reviewer does. MedSci Skills is a free, open-source toolkit built by a radiologist. You add it to Claude, an AI service, and the first step, a reporting-guideline check, runs in your browser with nothing to install.",
  startCta: "Run your first check",
  checksTitle: "What it checks in a manuscript",
  checks: [
    {
      title: "Reporting guidelines",
      body: `It picks the guideline that fits your study type from ${GUIDELINE_COUNT} reporting guidelines and risk-of-bias tools, including STROBE, CONSORT, STARD, PRISMA and TRIPOD+AI, and marks each item present, partial, missing or not applicable.`,
    },
    {
      title: "References",
      body: "It looks up each reference in PubMed, CrossRef and OpenAlex to see whether the paper exists and the authors are right. Use it to catch references made up by ChatGPT or another AI. Whether a paper supports your sentence is still for you to read and judge. This one needs an installation on your computer.",
    },
    {
      title: "Numbers",
      body: "It recalculates values that can be recalculated, such as participant counts and exclusions, percentages in tables and incidence rates, and compares them with the text.",
    },
    {
      title: "A reviewer's view",
      body: "It lists the points a reviewer is likely to raise, sorted into major and minor, with suggested fixes.",
    },
  ],
  sampleTitle: "What a result looks like",
  sampleDesc:
    "Part of a STROBE check on a sample manuscript built from public US health survey data (NHANES). The manuscript is a demonstration, also made with this toolkit, and the notes are shortened.",
  sampleHead: ["STROBE item", "Result", "Why"],
  sampleRows: [
    ["10. Study size", "Missing", "No justification for the number of participants"],
    ["12c. Missing data", "Partial", "Participants with missing data were excluded, but the text does not call it a complete-case analysis"],
    ["16a. Main results", "Partial", "Adjusted odds ratios only; no unadjusted estimate"],
    ["13b. Reasons for exclusion", "Present", "Given at each stage: age, missing BMI, unknown diabetes status"],
  ],
  sampleLink: "See the full checklist",
  needTitle: "What you need",
  needs: [
    "A Claude account. A free account is enough to start, but it has a usage limit, so a long manuscript may stop partway.",
    "The manuscript file (Word or PDF).",
    "A check that nothing in it identifies a patient. Remove names, record numbers, birth dates, and images that show a face or patient details before you upload.",
  ],
  stepsTitle: "Your first check, in the browser",
  stepsDesc:
    "Start with a reporting-guideline check. Menu names follow Claude's help pages as of December 2026. If your account comes from a hospital or university, its administrator may have blocked adding plugins.",
  steps: [
    {
      title: "Sign in to Claude",
      body: "Sign up or sign in at claude.ai. In Settings, under Capabilities, make sure “Code execution and file creation” (or “Create and edit files”) is on.",
    },
    {
      title: "Bring in MedSci Skills",
      body: "Open the Plugins page with the link below, choose Add, Add marketplace, then Add from a repository, and paste this address.",
      copy: REPO,
      link: { label: "Open the Plugins page in Claude", href: PLUGINS_URL },
    },
    {
      title: "Add the checking tools",
      body: "Find “MedSci Review & Compliance” in the list and select Add. It holds the reporting-guideline check and the reviewer-style review.",
    },
    {
      title: "Upload the manuscript in a new chat and ask",
      body: "Attach the file and write a request like the one below. Replace STROBE with the guideline for your study, or write “choose the right reporting guideline” if you are not sure.",
      copy: "Use the check-reporting skill to check this manuscript against STROBE, item by item. Start with the missing items.",
    },
  ],
  stepsNote:
    "If you get only a general answer, type / in the message box and pick check-reporting from the list. For the numbers and the reviewer's view, ask the same way: “Use the self-review skill to check the numbers in this manuscript and list what a reviewer is likely to raise.”",
  moreTitle: "References and statistics need an installation",
  moreBody:
    "The MedSci Skills reference check needs PubMed and CrossRef, which Claude in the browser cannot reach by default. To check references, run statistics and make figures, install the full set of skills on your computer and use them in the Code tab of the Claude desktop app. That needs a paid Claude plan. There is an installer you double-click, so you do not need a terminal. Once it is installed, turn off the plugin you added earlier so that the same skills do not show twice.",
  moreLinks: { install: "Installation guide", skills: "Skills for each situation", example: "Examples of number and reference errors it caught" },
  careTitle: "Before you use it",
  cares: [
    {
      title: "Your manuscript is sent to an AI company's servers",
      body: "On personal plans, chats may be used to train models; you can turn off “Help Improve our AI models” in Claude's Privacy settings. Check with your co-authors and your institution's rules too. Do not upload a manuscript you are reviewing for a journal unless the journal allows it.",
      link: { label: "Open Claude's Privacy settings", href: PRIVACY_URL },
    },
    {
      title: "Some alerts are wrong, and some errors are missed",
      body: "Check each alert against the manuscript and the source data. Results can differ a little from one run to the next, even for the same manuscript. No alerts does not mean the manuscript is correct.",
    },
    {
      title: "The journal's checklist is a separate form",
      body: "The result is a working list for revising the manuscript. Check the journal's policy on how to disclose AI use as well.",
    },
    {
      title: "It is not for patient care",
      body: "It helps with papers and research work only. Do not use it for diagnosis or treatment decisions.",
    },
  ],
};

export const PAPER_CHECK = { ko, en };
