import Link from "next/link";

const faqs = [
  {
    q: "Claude 구독이 반드시 필요한가요?",
    a: "이 가이드처럼 Claude Code에서 쓰려면 claude.ai 유료 요금제(Pro 이상)가 필요합니다. 무료 계정으로는 브라우저의 Claude에 플러그인으로 추가해 보고지침 점검 같은 일부 기능을 쓸 수 있습니다. 사용량만큼 내는 Anthropic Console(API) 계정으로도 Claude Code를 쓸 수 있습니다. MedSci Skills 자체는 무료이며, 별도 요금제가 있는 Codex, Cursor, GitHub Copilot에서도 동작합니다.",
  },
  {
    q: "내 데이터가 외부로 유출되지는 않나요?",
    a: "로컬 모델을 쓰는 경우가 아니라면, AI 도구가 읽은 내용은 처리를 위해 제공사 서버로 전송됩니다. Claude 개인 요금제(Free, Pro, Max, Ultra)는 모델 개선 설정이 켜져 있으면 대화가 모델 학습에 쓰일 수 있으니 개인정보 설정을 확인하세요. Team, Enterprise, API 계정은 기본적으로 학습에 쓰이지 않습니다. 환자 데이터는 반드시 비식별화한 뒤 사용하세요. IRB 규정을 지키는 것은 연구자의 책임입니다.",
  },
  {
    q: "한국어로 프롬프트를 입력해도 되나요?",
    a: "네. Claude는 한국어를 잘 이해합니다. 다만 논문 초고는 영어로 생성하는 것이 기본 설정입니다. 한국어 논문이 필요하면 '한국어로 작성해줘'라고 추가하면 됩니다.",
  },
  {
    q: "인터넷이 없으면 사용할 수 없나요?",
    a: "맞습니다. Claude Code는 Anthropic 서버와 통신해야 하므로 인터넷 연결이 필수입니다.",
  },
  {
    q: "기존 SPSS/R 분석 결과와 다르면 어떻게 하나요?",
    a: "MedSci Skills는 Python/R 코드를 생성하고 실행합니다. 결과가 다르다면 사용된 통계 방법, 모수/비모수 선택, 결측치 처리 방식을 비교해보세요. 생성된 코드는 투명하게 공개되므로 직접 검증할 수 있습니다.",
  },
  {
    q: "Windows에서도 동일하게 작동하나요?",
    a: "네. Claude Code Desktop은 macOS와 Windows 모두 지원합니다. 다만 일부 Python 패키지 설치 시 Windows에서 추가 설정이 필요할 수 있습니다 (예: Visual C++ Build Tools). Claude가 에러가 나면 해결 방법을 알려줍니다.",
  },
  {
    q: "R을 몰라도 메타분석을 할 수 있나요?",
    a: "네. meta-analysis 스킬이 R 코드를 자동으로 생성하고 실행합니다. R이 설치되어 있어야 하지만, R 문법을 직접 작성할 필요는 없습니다. Claude에게 '메타분석 해줘'라고 말하면 됩니다.",
  },
  {
    q: "하나의 스킬만 설치해도 되나요?",
    a: "네. 예를 들어 reporting guideline 점검만 필요하다면 check-reporting 폴더만 복사하거나 'gh skill install Aperivue/medsci-skills check-reporting --agent claude-code --scope user'를 실행하면 됩니다. 일부 스킬은 다른 스킬의 스크립트를 함께 쓰므로, 확실하지 않으면 전체를 설치하세요. orchestrate 스킬을 함께 설치하면 자동 라우팅도 가능해져서 편리합니다.",
  },
  {
    q: "이 도구로 쓴 논문을 투고해도 되나요?",
    a: "네. 다만 AI 도구 사용을 저널에 공개하는 것을 권장합니다. 대부분의 저널이 Methods 또는 Acknowledgements에 AI 사용을 기재하도록 요구합니다. MedSci Skills는 도구를 자동으로 기록하므로 투명성을 유지할 수 있습니다.",
  },
  {
    q: "스킬 업데이트는 어떻게 하나요?",
    a: "터미널에서 'npx medsci-skills@latest install'을 실행하거나, Claude에게 대신 실행해 달라고 하세요. classroom 설치 파일로 설치했다면 바탕화면의 'Update MedSci Skills' 아이콘을 더블클릭하면 됩니다. 설치 프로그램은 직접 수정한 스킬을 교체하기 전에 백업해 둡니다. 새 ZIP으로 직접 덮어쓰면 파일이 추가만 되고 지워지지는 않으므로, 수정한 스킬을 먼저 백업하고 v7에서 이름이 바뀌거나 없어진 스킬은 저장소의 MIGRATION-v7.md를 따르세요.",
  },
  {
    q: "슬래시 명령어를 외워야 하나요?",
    a: "아니요. 하고 싶은 일을 평소 말하듯 설명하면 됩니다. 예: '폐결절 AI 연구 논문 찾아줘', '내 원고 STARD 가이드라인으로 검사해줘.' Claude가 알맞은 스킬을 자동으로 선택합니다. /search-lit이나 /check-reporting 같은 슬래시 명령어는 단축키로 쓸 수 있지만, 필수는 아닙니다.",
  },
  {
    q: "프로그래밍을 전혀 몰라도 되나요?",
    a: "네. MedSci Skills는 프로그래밍 경험이 없는 의사가 만들었습니다. 동료에게 업무를 설명하듯 자연어로 대화하면 됩니다. 코드 작성, 파일 관리, 도구 선택은 Claude가 알아서 처리합니다. 필요한 것은 연구 전문 지식뿐입니다.",
  },
];

export default function FaqContentKo({ lang }: { lang: string }) {
  return (
    <div>
      <h1 className="text-3xl font-semibold">자주 묻는 질문</h1>
      <p className="mt-2 text-foreground/60">
        MedSci Skills 사용 중 궁금한 점을 모았습니다.
      </p>

      <div className="mt-8 space-y-6">
        {faqs.map((faq, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-surface p-6"
          >
            <h2 className="font-semibold">{faq.q}</h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/60">
              {faq.a}
            </p>
          </div>
        ))}
      </div>

      {/* Support */}
      <section className="mt-10 rounded-2xl border border-border bg-muted p-6">
        <h2 className="font-semibold">여기에 없는 질문이 있나요?</h2>
        <p className="mt-2 text-sm text-foreground/60">
          GitHub Issues에 질문을 남기거나, 워크숍에서 직접 물어보세요.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <a
            href="https://github.com/Aperivue/medsci-skills/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-foreground/40 px-5 py-2 text-sm font-medium transition-colors hover:bg-surface"
          >
            GitHub Issues
          </a>
          <Link
            href={`/${lang}/about#contact`}
            className="rounded-md border border-foreground/40 px-5 py-2 text-sm font-medium transition-colors hover:bg-surface"
          >
            문의하기
          </Link>
        </div>
      </section>

      {/* Navigation */}
      <div className="mt-10 flex items-center justify-between">
        <Link
          href={`/${lang}/skills/guide/customize`}
          className="text-sm text-foreground/70 hover:text-primary"
        >
          &larr; 이전: 커스터마이즈
        </Link>
        <Link
          href={`/${lang}/skills/guide`}
          className="text-sm text-foreground/70 hover:text-primary"
        >
          가이드 처음으로
        </Link>
      </div>
    </div>
  );
}
