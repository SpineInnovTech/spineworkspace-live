import clsx from "clsx";
import svgPaths from "./svg-dz7rljfjhi";
import imgImg from "figma:asset/a76fd4f119a6c6a979f0bd213fd10e1d85edd796.png";

function Container({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="flex-[1_0_0] h-[39.5px] min-h-px min-w-px relative">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        {children}
      </div>
    </div>
  );
}

function Svg({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="h-[17px] relative shrink-0 w-[36px]">
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 36 17"
      >
        {children}
      </svg>
    </div>
  );
}
type Wrapper5Props = {
  additionalClassNames?: string;
};

function Wrapper5({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper5Props>) {
  return (
    <div className={clsx("size-[21px]", additionalClassNames)}>
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 21 21"
      >
        {children}
      </svg>
    </div>
  );
}
type DivProps = {
  additionalClassNames?: string;
};

function Div({ children, additionalClassNames = "" }: React.PropsWithChildren<DivProps>) {
  return (
    <div
      className={clsx(
        "bg-[rgba(30,42,74,0.05)] relative rounded-[11px] shrink-0 w-full",
        additionalClassNames
      )}
    >
      <div className="content-stretch flex flex-col items-start pt-[10.5px] px-[14px] relative size-full">
        {children}
      </div>
    </div>
  );
}
type Wrapper4Props = {
  additionalClassNames?: string;
};

function Wrapper4({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper4Props>) {
  return (
    <div className={clsx("h-[45.5px] relative shrink-0", additionalClassNames)}>
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        {children}
      </div>
    </div>
  );
}
type Wrapper3Props = {
  additionalClassNames?: string;
};

function Wrapper3({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper3Props>) {
  return (
    <div className={clsx("relative shrink-0", additionalClassNames)}>
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        {children}
      </div>
    </div>
  );
}

function Wrapper2({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0 size-[28px]">
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 28 28"
      >
        {children}
      </svg>
    </div>
  );
}
type Wrapper1Props = {
  additionalClassNames?: string;
};

function Wrapper1({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper1Props>) {
  return (
    <div className={additionalClassNames}>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] not-italic relative shrink-0 text-[13px] text-[rgba(255,255,255,0.4)] text-center tracking-[-0.0762px] whitespace-nowrap">
        {children}
      </p>
    </div>
  );
}
type WrapperProps = {
  additionalClassNames?: string;
};

function Wrapper({ children, additionalClassNames = "" }: React.PropsWithChildren<WrapperProps>) {
  return (
    <Wrapper1
      additionalClassNames={clsx(
        "absolute content-stretch flex h-[19.5px] items-center left-0 top-0",
        additionalClassNames
      )}
    >
      {children}
    </Wrapper1>
  );
}

function SocialIcon({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="relative shrink-0 size-[14px]">
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 14 14"
      >
        <g id="social.icon">{children}</g>
      </svg>
    </div>
  );
}
type ArrowRightProps = {
  additionalClassNames?: string;
};

function ArrowRight({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<ArrowRightProps>) {
  return (
    <div className={clsx("absolute size-[17.5px]", additionalClassNames)}>
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 17.5 17.5"
      >
        <g id="ArrowRight">{children}</g>
      </svg>
    </div>
  );
}
type MotionDivProps = {
  additionalClassNames?: string;
};

function MotionDiv({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<MotionDivProps>) {
  return (
    <div
      className={clsx(
        "bg-white justify-self-stretch relative rounded-[32px] self-stretch shrink-0",
        additionalClassNames
      )}
    >
      <div className="overflow-clip rounded-[inherit] size-full">
        <div className="content-stretch flex flex-col gap-[21px] items-start pb-px pt-[36px] px-[36px] relative size-full">
          {children}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute border border-[#f1f5f9] border-solid inset-0 pointer-events-none rounded-[32px]"
      />
    </div>
  );
}
type ButtonText1Props = {
  text: string;
  additionalClassNames?: string;
};

function ButtonText1({ text, additionalClassNames = "" }: ButtonText1Props) {
  return (
    <div
      className={clsx(
        "absolute content-stretch flex h-[30.5px] items-center px-[14px] py-[7px] rounded-[33554400px] top-[1.75px]",
        additionalClassNames
      )}
    >
      <p className="font-['Inter:Black',sans-serif] font-black leading-[16.5px] not-italic relative shrink-0 text-[#1e2a4a] text-[11px] text-center tracking-[1.7145px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type ChevronDownProps = {
  additionalClassNames?: string;
};

function ChevronDown({ additionalClassNames = "" }: ChevronDownProps) {
  return (
    <div className={clsx("absolute size-[10.5px] top-[10px]", additionalClassNames)}>
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 10.5 10.5"
      >
        <g id="ChevronDown">
          <path
            d={svgPaths.p1185f200}
            id="Vector"
            stroke="var(--stroke-0, #1E2A4A)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="0.875"
          />
        </g>
      </svg>
    </div>
  );
}
type ContainerText3Props = {
  text: string;
};

function ContainerText3({ text }: ContainerText3Props) {
  return (
    <div className="h-[24.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-0 not-italic text-[#0f172b] text-[17.5px] top-[-1px] tracking-[-0.4358px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type ContainerText2Props = {
  text: string;
};

function ContainerText2({ text }: ContainerText2Props) {
  return (
    <div className="h-[15px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#90a1b9] text-[10px] top-0 tracking-[1.1172px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type ContainerText1Props = {
  text: string;
  additionalClassNames?: string;
};

function ContainerText1({ text, additionalClassNames = "" }: ContainerText1Props) {
  return (
    <div
      className={clsx(
        "absolute content-stretch flex h-[28px] items-center top-0",
        additionalClassNames
      )}
    >
      <p className="font-['Inter:Black',sans-serif] font-black leading-[28px] not-italic relative shrink-0 text-[#0f172b] text-[21px] text-center tracking-[-1.4089px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PText1Props = {
  text: string;
  additionalClassNames?: string;
};

function PText1({ text, additionalClassNames = "" }: PText1Props) {
  return (
    <div className={clsx("absolute h-[16.5px] top-0", additionalClassNames)}>
      <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-0 not-italic text-[11px] text-[rgba(255,255,255,0.2)] top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type ButtonTextProps = {
  text: string;
  additionalClassNames?: string;
};

function ButtonText({ text, additionalClassNames = "" }: ButtonTextProps) {
  return (
    <Wrapper1
      additionalClassNames={clsx(
        "absolute content-stretch flex items-center left-0 top-0",
        additionalClassNames
      )}
    >
      {text}
    </Wrapper1>
  );
}
type HText1Props = {
  text: string;
};

function HText1({ text }: HText1Props) {
  return (
    <div className="h-[16.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-0 not-italic text-[11px] text-[rgba(255,255,255,0.6)] top-0 tracking-[2.2645px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type ContainerTextProps = {
  text: string;
  additionalClassNames?: string;
};

function ContainerText({ text, additionalClassNames = "" }: ContainerTextProps) {
  return (
    <div
      className={clsx(
        "absolute content-stretch flex h-[24.5px] items-center top-0",
        additionalClassNames
      )}
    >
      <p className="font-['Inter:Black',sans-serif] font-black leading-[24.5px] not-italic relative shrink-0 text-[#0f172b] text-[17.5px] tracking-[-1.3108px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PTextProps = {
  text: string;
};

function PText({ text }: PTextProps) {
  return (
    <div className="h-[17.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Bold_Italic',sans-serif] font-bold italic leading-[17.5px] left-0 text-[#1e2a4a] text-[12.25px] top-0 tracking-[-0.0179px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type HTextProps = {
  text: string;
  additionalClassNames?: string;
};

function HText({ text, additionalClassNames = "" }: HTextProps) {
  return (
    <div className={clsx("absolute h-[24.5px] left-0 top-[21px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-0 not-italic text-[#1e2a4a] text-[17.5px] top-[-1px] tracking-[-0.8733px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}

export default function WorkspaceLive() {
  return (
    <div className="bg-white relative size-full" data-name="Workspace Live">
      <div
        className="absolute bg-white content-stretch flex flex-col h-[840px] items-start left-0 top-0 w-[1025px]"
        data-name="Body"
      >
        <div className="bg-white h-[10769.984px] relative shrink-0 w-full" data-name="motion.main">
          <div
            className="absolute bg-white content-stretch flex flex-col gap-[84px] h-[1288.563px] items-start left-0 pt-[112px] px-[28px] top-[1486.83px] w-[1025px]"
            data-name="div"
          >
            <div className="h-[205.688px] relative shrink-0 w-full" data-name="motion.div">
              <div
                className="absolute font-['Inter:Black',sans-serif] font-black h-[92.375px] leading-[46.2px] left-0 not-italic text-[42px] text-center top-0 tracking-[-0.6809px] w-[969px] whitespace-nowrap"
                data-name="h2"
              >
                <p className="-translate-x-1/2 absolute left-[484.97px] text-[#1e2a4a] top-px">
                  The Four Problems
                </p>
                <p className="-translate-x-1/2 absolute left-[484.03px] text-[#f54476] top-[47.19px]">
                  Draining Every Team
                </p>
              </div>
              <div
                className="absolute h-[85.313px] left-[190.5px] top-[120.38px] w-[588px]"
                data-name="p"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[294.16px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[521px]">{`Modern teams aren't struggling because they lack talent. They're struggling because their work lives in fragments — and every day becomes plumbing.`}</p>
              </div>
            </div>
            <div
              className="gap-x-[28px] gap-y-[28px] grid grid-cols-[repeat(2,minmax(0,1fr))] grid-rows-[repeat(2,minmax(0,1fr))] h-[613px] relative shrink-0 w-full"
              data-name="Container"
            >
              <MotionDiv additionalClassNames="col-1 row-1">
                <div
                  className="content-stretch flex gap-[21px] h-[49px] items-start relative shrink-0 w-full"
                  data-name="div"
                >
                  <Wrapper3 additionalClassNames="bg-[rgba(245,68,118,0.05)] rounded-[14px] size-[49px]">
                    <Wrapper2>
                      <g id="MessageSquareOff">
                        <path
                          d={svgPaths.p14458400}
                          id="Vector"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d={svgPaths.p51d8200}
                          id="Vector_2"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d={svgPaths.p36621580}
                          id="Vector_3"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                      </g>
                    </Wrapper2>
                  </Wrapper3>
                  <Wrapper4 additionalClassNames="w-[159.203px]">
                    <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#f54476] text-[10px] top-[4px] tracking-[3.1172px] uppercase whitespace-nowrap">
                      01
                    </p>
                    <HText text="AI Chats Disappear" additionalClassNames="w-[159.203px]" />
                  </Wrapper4>
                </div>
                <div className="h-[91px] relative shrink-0 w-full" data-name="p">
                  <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[387px]">
                    You have an incredible brainstorming session with ChatGPT, Claude, or Gemini.
                    You shape an idea, refine strategy, get clarity. Then the tab closes — and the
                    intelligence is gone. Three weeks later, you start over.
                  </p>
                </div>
                <Div additionalClassNames="h-[38.5px]">
                  <PText text="AI becomes a treadmill — not a memory." />
                </Div>
              </MotionDiv>
              <MotionDiv additionalClassNames="col-2 row-1">
                <div
                  className="content-stretch flex gap-[21px] h-[49px] items-start relative shrink-0 w-full"
                  data-name="div"
                >
                  <Wrapper3 additionalClassNames="bg-[rgba(245,68,118,0.05)] rounded-[14px] size-[49px]">
                    <Wrapper2>
                      <g id="DatabaseZap">
                        <path
                          d={svgPaths.p26fa6400}
                          id="Vector"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d={svgPaths.p23b6b880}
                          id="Vector_2"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d="M24.5 5.83333V9.33333"
                          id="Vector_3"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d={svgPaths.p18c104be}
                          id="Vector_4"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d={svgPaths.p3dc78900}
                          id="Vector_5"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                      </g>
                    </Wrapper2>
                  </Wrapper3>
                  <Wrapper4 additionalClassNames="w-[307.266px]">
                    <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#f54476] text-[10px] top-[4px] tracking-[3.1172px] uppercase whitespace-nowrap">
                      02
                    </p>
                    <HText
                      text="Data Is Everywhere, Delivers Nothing"
                      additionalClassNames="w-[307.266px]"
                    />
                  </Wrapper4>
                </div>
                <div className="h-[68.25px] relative shrink-0 w-full" data-name="p">
                  <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[398px]">
                    CRM has accounts. Billing has payments. Support has tickets. Slack has real
                    conversations. Email has commitments. Each tool holds a piece, but no one sees
                    the whole customer.
                  </p>
                </div>
                <Div additionalClassNames="h-[38.5px]">
                  <PText text="You have data everywhere — but intelligence nowhere." />
                </Div>
              </MotionDiv>
              <MotionDiv additionalClassNames="col-1 row-2">
                <div
                  className="content-stretch flex gap-[21px] h-[49px] items-start relative shrink-0 w-full"
                  data-name="div"
                >
                  <Wrapper3 additionalClassNames="bg-[rgba(245,68,118,0.05)] rounded-[14px] size-[49px]">
                    <Wrapper2>
                      <g id="FileQuestion">
                        <path
                          d="M14 19.8333H14.0117"
                          id="Vector"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d={svgPaths.p3da6200}
                          id="Vector_2"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                        <path
                          d={svgPaths.p3648c980}
                          id="Vector_3"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                      </g>
                    </Wrapper2>
                  </Wrapper3>
                  <Wrapper4 additionalClassNames="w-[312.906px]">
                    <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#f54476] text-[10px] top-[4px] tracking-[3.1172px] uppercase whitespace-nowrap">
                      03
                    </p>
                    <HText
                      text="Documents Go In, Nothing Comes Out"
                      additionalClassNames="w-[312.906px]"
                    />
                  </Wrapper4>
                </div>
                <div className="h-[91px] relative shrink-0 w-full" data-name="p">
                  <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[397px]">{`Strategy docs in Notion. Meeting notes in Google Docs. Contracts in Dropbox. Research in PDFs. Each took real effort — but later, no one can find them, and insights don't surface when decisions are made.`}</p>
                </div>
                <Div additionalClassNames="h-[38.5px]">
                  <PText text="Your best thinking becomes archived content." />
                </Div>
              </MotionDiv>
              <MotionDiv additionalClassNames="col-2 row-2">
                <div
                  className="content-stretch flex gap-[21px] h-[49px] items-start relative shrink-0 w-full"
                  data-name="div"
                >
                  <Wrapper3 additionalClassNames="bg-[rgba(245,68,118,0.05)] rounded-[14px] size-[49px]">
                    <Wrapper2>
                      <g id="Wrench">
                        <path
                          d={svgPaths.p6454200}
                          id="Vector"
                          stroke="var(--stroke-0, #F54476)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.33333"
                        />
                      </g>
                    </Wrapper2>
                  </Wrapper3>
                  <Wrapper4 additionalClassNames="w-[282.063px]">
                    <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#f54476] text-[10px] top-[4px] tracking-[3.1172px] uppercase whitespace-nowrap">
                      04
                    </p>
                    <HText
                      text="You Do Plumbing Every Single Day"
                      additionalClassNames="w-[282.063px]"
                    />
                  </Wrapper4>
                </div>
                <div className="h-[68.25px] relative shrink-0 w-full" data-name="p">
                  <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[383px]">{`Copy/paste between apps. Export/import spreadsheets. Update the same truth in three places. Chase 'where is that doc?' Rebuild dashboards because numbers don't match.`}</p>
                </div>
                <Div additionalClassNames="h-[56px]">
                  <div className="h-[35px] relative shrink-0 w-full" data-name="p">
                    <p className="absolute font-['Inter:Bold_Italic',sans-serif] font-bold italic leading-[17.5px] left-0 text-[#1e2a4a] text-[12.25px] top-0 tracking-[-0.0179px] w-[333px]">{`You're not doing your job. You're maintaining a broken system of context.`}</p>
                  </div>
                </Div>
              </MotionDiv>
            </div>
          </div>
          <div
            className="absolute bg-white content-stretch flex flex-col gap-[84px] h-[1060.875px] items-start left-0 px-[28px] top-[2887.39px] w-[1025px]"
            data-name="div"
          >
            <div className="h-[169.375px] relative shrink-0 w-full" data-name="Container">
              <div className="absolute h-[92.375px] left-0 top-0 w-[969px]" data-name="h2">
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[484.64px] not-italic text-[#1e2a4a] text-[42px] text-center top-px tracking-[-0.6809px] uppercase w-[843px]">
                  A Workspace That Understands Your Work
                </p>
              </div>
              <div
                className="absolute h-[49px] left-[148.5px] top-[120.38px] w-[672px]"
                data-name="p"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[24.5px] left-[336.09px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[666px]">
                  IntegrateWise is a workspace that brings your fragments together — empowered by AI
                  that continuously turns them into usable intelligence.
                </p>
              </div>
            </div>
            <div className="h-[807.5px] relative shrink-0 w-full" data-name="Container">
              <div className="gap-x-[84px] gap-y-[84px] grid grid-cols-[repeat(2,minmax(0,1fr))] grid-rows-[repeat(1,minmax(0,1fr))] pr-[526.5px] relative size-full">
                <div
                  className="col-1 justify-self-stretch row-1 self-stretch shrink-0"
                  data-name="Container"
                />
              </div>
            </div>
          </div>
          <div
            className="absolute bg-white content-stretch flex flex-col gap-[84px] h-[907.375px] items-start left-0 pt-[112px] px-[28px] top-[5639.92px] w-[1025px]"
            data-name="div"
          >
            <div
              className="font-['Inter:Black',sans-serif] font-black h-[92.375px] leading-[46.2px] not-italic relative shrink-0 text-[42px] text-center tracking-[-0.6809px] uppercase w-full whitespace-nowrap"
              data-name="h2"
            >
              <p className="-translate-x-1/2 absolute left-[484.92px] text-[#1e2a4a] top-px">
                Others Move Data.
              </p>
              <p className="-translate-x-1/2 absolute left-[484.53px] text-[#f54476] top-[47.19px]">
                IntegrateWise Creates Understanding.
              </p>
            </div>
            <div
              className="bg-white h-[507px] relative rounded-[40px] shrink-0 w-full"
              data-name="Container"
            >
              <div
                aria-hidden="true"
                className="absolute border border-[#f1f5f9] border-solid inset-0 pointer-events-none rounded-[40px] shadow-[0px_40px_80px_-20px_rgba(30,42,74,0.1)]"
              />
            </div>
          </div>
          <div
            className="absolute bg-white h-[870.688px] left-0 top-[6547.3px] w-[1025px]"
            data-name="div"
          >
            <div
              className="absolute h-[123.188px] left-[28px] top-[112px] w-[969px]"
              data-name="Container"
            >
              <div className="absolute h-[46.188px] left-0 top-0 w-[969px]" data-name="h2">
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[485.09px] not-italic text-[#1e2a4a] text-[42px] text-center top-px tracking-[-0.6809px] uppercase whitespace-nowrap">
                  Integrate with your entire ecosystem
                </p>
              </div>
              <div
                className="absolute h-[49px] left-[190.5px] top-[74.19px] w-[588px]"
                data-name="p"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[24.5px] left-[294.36px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[564px]">
                  IntegrateWise connects to over 100+ platforms out of the box, unifying their data
                  into a living truth layer for intelligent insights.
                </p>
              </div>
            </div>
            <div
              className="absolute h-[222.5px] left-[28px] top-[319.19px] w-[969px]"
              data-name="Container"
            />
            <div
              className="absolute h-[24.5px] left-[28px] opacity-30 top-[611.69px] w-[969px]"
              data-name="Container"
            >
              <div
                className="absolute h-[24.5px] left-[119.61px] top-0 w-[75.328px]"
                data-name="Container"
              >
                <Wrapper5 additionalClassNames="absolute left-0 top-[1.75px]">
                  <g clipPath="url(#clip0_2076_1449)" id="Slack">
                    <path
                      d={svgPaths.p34194780}
                      id="Vector"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.pa279600}
                      id="Vector_2"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p35fe2100}
                      id="Vector_3"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p37ba2c00}
                      id="Vector_4"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p21f8f400}
                      id="Vector_5"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p2cab8680}
                      id="Vector_6"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p1d87a80}
                      id="Vector_7"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.pb680f00}
                      id="Vector_8"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_2076_1449">
                      <rect fill="white" height="21" width="21" />
                    </clipPath>
                  </defs>
                </Wrapper5>
                <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[31.5px] not-italic text-[#0f172b] text-[17.5px] top-[-1px] tracking-[-1.3108px] whitespace-nowrap">{` Slack`}</p>
              </div>
              <div
                className="absolute h-[24.5px] left-[250.94px] top-0 w-[87.766px]"
                data-name="Container"
              >
                <Wrapper5 additionalClassNames="absolute left-0 top-[1.75px]">
                  <g id="Github">
                    <path
                      d={svgPaths.p5f85a40}
                      id="Vector"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p105bc500}
                      id="Vector_2"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                  </g>
                </Wrapper5>
                <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[31.5px] not-italic text-[#0f172b] text-[17.5px] top-[-1px] tracking-[-1.3108px] whitespace-nowrap">{` GitHub`}</p>
              </div>
              <div
                className="absolute h-[24.5px] left-[394.7px] top-0 w-[61.641px]"
                data-name="Container"
              >
                <Wrapper5 additionalClassNames="absolute left-0 top-[1.75px]">
                  <g clipPath="url(#clip0_2076_1466)" id="Component">
                    <path
                      d={svgPaths.p153aec0}
                      id="Vector"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p1f1fb900}
                      id="Vector_2"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p2bd75a00}
                      id="Vector_3"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                    <path
                      d={svgPaths.p2278f100}
                      id="Vector_4"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_2076_1466">
                      <rect fill="white" height="21" width="21" />
                    </clipPath>
                  </defs>
                </Wrapper5>
                <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[31.5px] not-italic text-[#0f172b] text-[17.5px] top-[-1px] tracking-[-1.3108px] whitespace-nowrap">{` Jira`}</p>
              </div>
              <div
                className="absolute h-[24.5px] left-[512.34px] top-0 w-[103.922px]"
                data-name="Container"
              >
                <Wrapper5 additionalClassNames="absolute left-0 top-[1.75px]">
                  <g clipPath="url(#clip0_2076_1492)" id="Activity">
                    <path
                      d={svgPaths.p12d52400}
                      id="Vector"
                      stroke="var(--stroke-0, #0F172B)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_2076_1492">
                      <rect fill="white" height="21" width="21" />
                    </clipPath>
                  </defs>
                </Wrapper5>
                <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[31.5px] not-italic text-[#0f172b] text-[17.5px] top-[-1px] tracking-[-1.3108px] whitespace-nowrap">{` Mixpanel`}</p>
              </div>
              <ContainerText text="Stripe" additionalClassNames="left-[672.27px] w-[48.422px]" />
              <ContainerText text="Segment" additionalClassNames="left-[776.69px] w-[72.688px]" />
            </div>
            <div
              className="absolute bg-[#1e2a4a] h-[52.5px] left-[348.89px] rounded-[33554400px] shadow-[0px_25px_50px_0px_rgba(30,42,74,0.2)] top-[706.19px] w-[327.203px]"
              data-name="button"
            >
              <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[17.5px] left-[150.5px] not-italic text-[12.25px] text-center text-white top-[17.5px] tracking-[1.2071px] uppercase whitespace-nowrap">{`VIEW ALL 100+ INTEGRATIONS `}</p>
              <ArrowRight additionalClassNames="left-[274.7px] top-[17.5px]">
                <path
                  d="M3.64583 8.75H13.8542"
                  id="Vector"
                  stroke="var(--stroke-0, white)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.45833"
                />
                <path
                  d={svgPaths.p8778700}
                  id="Vector_2"
                  stroke="var(--stroke-0, white)"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.45833"
                />
              </ArrowRight>
            </div>
          </div>
          <div
            className="absolute bg-white h-[1044.813px] left-0 top-[7529.98px] w-[1025px]"
            data-name="div"
          >
            <div
              className="absolute h-[155.313px] left-[28px] top-0 w-[969px]"
              data-name="Container"
            >
              <div className="absolute h-[42px] left-0 top-0 w-[969px]" data-name="h2">
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[42px] left-[484.36px] not-italic text-[#1e2a4a] text-[42px] text-center top-px tracking-[-0.6809px] uppercase whitespace-nowrap">
                  What You Get with IntegrateWise
                </p>
              </div>
              <div
                className="absolute h-[85.313px] left-[190.5px] top-[70px] w-[588px]"
                data-name="p"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[294.25px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[522px]">
                  Not another tool to manage. A workspace that eliminates the fragmentation tax and
                  turns your existing work into compounding intelligence.
                </p>
              </div>
            </div>
            <div
              className="absolute h-[679.5px] left-[28px] top-[239.31px] w-[969px]"
              data-name="Container"
            />
            <div
              className="absolute h-[56px] left-[28px] top-[988.81px] w-[969px]"
              data-name="Container"
            >
              <div className="absolute h-[14px] left-0 top-0 w-[969px]" data-name="p">
                <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[14px] left-[484.66px] not-italic text-[#90a1b9] text-[10.5px] text-center top-0 tracking-[1.1423px] uppercase whitespace-nowrap">
                  This is the difference between integration and integration intelligence.
                </p>
              </div>
              <div
                className="absolute h-[17.5px] left-[359.44px] top-[38px] w-[250.109px]"
                data-name="button"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[17.5px] left-[111.5px] not-italic text-[#3f5185] text-[12.25px] text-center top-0 tracking-[1.2071px] uppercase whitespace-nowrap">{`EXPLORE THE ARCHITECTURE `}</p>
                <ArrowRight additionalClassNames="left-[232.61px] top-0">
                  <path
                    d="M3.64583 8.75H13.8542"
                    id="Vector"
                    stroke="var(--stroke-0, #3F5185)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.45833"
                  />
                  <path
                    d={svgPaths.p8778700}
                    id="Vector_2"
                    stroke="var(--stroke-0, #3F5185)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.45833"
                  />
                </ArrowRight>
              </div>
            </div>
          </div>
          <div
            className="absolute bg-white content-stretch flex flex-col h-[1502.938px] items-start left-0 overflow-clip pt-[112px] top-[8686.8px] w-[1025px]"
            data-name="section"
          >
            <div className="h-[1278.938px] relative shrink-0 w-full" data-name="div">
              <div className="content-stretch flex flex-col gap-[84px] items-start px-[28px] relative size-full">
                <div className="h-[230.844px] shrink-0 w-full" data-name="Container" />
                <div className="h-[635.094px] shrink-0 w-full" data-name="Container" />
              </div>
            </div>
          </div>
          <div
            className="absolute bg-[#1e2a4a] h-[580.25px] left-0 top-[10189.73px] w-[1025px]"
            data-name="div"
          >
            <div
              className="absolute h-[214.25px] left-[28px] top-[70px] w-[969px]"
              data-name="Container"
            >
              <div
                className="absolute h-[214.25px] left-0 top-0 w-[304.328px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[24.5px] left-0 top-0 w-[154.438px]"
                  data-name="Container"
                >
                  <div
                    className="absolute content-stretch flex gap-[7px] h-[24.5px] items-center left-0 top-0 w-[154.438px]"
                    data-name="span"
                  >
                    <Svg>
                      <g clipPath="url(#clip0_2076_1480)" id="svg">
                        <path
                          d={svgPaths.p2a321200}
                          fill="var(--fill-0, white)"
                          fillOpacity="0.9"
                          id="Vector"
                        />
                        <path
                          d={svgPaths.p89b7f00}
                          fill="var(--fill-0, white)"
                          fillOpacity="0.7"
                          id="Vector_2"
                        />
                        <path
                          d={svgPaths.p3e2c2900}
                          fill="var(--fill-0, white)"
                          fillOpacity="0.9"
                          id="Vector_3"
                        />
                        <path
                          d={svgPaths.p1672ab80}
                          fill="var(--fill-0, white)"
                          fillOpacity="0.8"
                          id="Vector_4"
                        />
                      </g>
                      <defs>
                        <clipPath id="clip0_2076_1480">
                          <rect fill="white" height="17" width="36" />
                        </clipPath>
                      </defs>
                    </Svg>
                    <div
                      className="flex-[1_0_0] h-[24.5px] min-h-px min-w-px relative"
                      data-name="Text"
                    >
                      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                        <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[0] left-0 not-italic text-[17.5px] text-white top-[-1px] tracking-[-0.8733px] whitespace-nowrap">
                          <span className="leading-[24.5px]">Integrate</span>
                          <span className="leading-[24.5px] text-[rgba(255,255,255,0.8)]">
                            Wise
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute h-[79.625px] left-0 top-[42px] w-[280px]" data-name="p">
                  <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[19.906px] left-0 not-italic text-[12.25px] text-[rgba(255,255,255,0.4)] top-0 tracking-[-0.0179px] w-[249px]">
                    The integration intelligence workspace that makes your tools smarter every day —
                    empowered by AI, with humans always in control.
                  </p>
                </div>
                <div
                  className="absolute content-stretch flex gap-[10.5px] h-[31.5px] items-start left-0 top-[142.63px] w-[304.328px]"
                  data-name="Container"
                >
                  <Wrapper3 additionalClassNames="bg-[rgba(255,255,255,0.05)] rounded-[7px] size-[31.5px]">
                    <SocialIcon>
                      <path
                        d={svgPaths.p4346300}
                        id="Vector"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                    </SocialIcon>
                  </Wrapper3>
                  <Wrapper3 additionalClassNames="bg-[rgba(255,255,255,0.05)] rounded-[7px] size-[31.5px]">
                    <SocialIcon>
                      <path
                        d={svgPaths.p17d70d00}
                        id="Vector"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                      <path
                        d={svgPaths.p73a5000}
                        id="Vector_2"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                      <path
                        d={svgPaths.p34626280}
                        id="Vector_3"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                    </SocialIcon>
                  </Wrapper3>
                  <Wrapper3 additionalClassNames="bg-[rgba(255,255,255,0.05)] rounded-[7px] size-[31.5px]">
                    <SocialIcon>
                      <path
                        d={svgPaths.p25b05a00}
                        id="Vector"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                      <path
                        d={svgPaths.p3623b300}
                        id="Vector_2"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                    </SocialIcon>
                  </Wrapper3>
                  <Wrapper3 additionalClassNames="bg-[rgba(255,255,255,0.05)] rounded-[7px] size-[31.5px]">
                    <SocialIcon>
                      <path
                        d={svgPaths.p5c184f0}
                        id="Vector"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                      <path
                        d={svgPaths.p2a640080}
                        id="Vector_2"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                    </SocialIcon>
                  </Wrapper3>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[332.33px] top-0 w-[138.172px]"
                data-name="Container"
              >
                <HText1 text="Platform" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[180.25px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Overview" additionalClassNames="h-[19.5px] w-[70.031px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText
                      text="Architecture"
                      additionalClassNames="h-[19.5px] w-[89.172px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Features" additionalClassNames="h-[19.5px] w-[66.344px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Security" additionalClassNames="h-[19.5px] w-[63.625px]" />
                  </div>
                  <div className="h-[39px] relative shrink-0 w-full" data-name="li">
                    <ButtonText
                      text="Enterprise Integration"
                      additionalClassNames="h-[39px] w-[138.172px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="AI Pillars" additionalClassNames="h-[19.5px] w-[65.891px]" />
                  </div>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[498.5px] top-0 w-[138.156px]"
                data-name="Container"
              >
                <HText1 text="Solutions" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[160.75px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Use Cases" additionalClassNames="h-[19.5px] w-[77.641px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText
                      text="Customer Success"
                      additionalClassNames="h-[19.5px] w-[128.125px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText
                      text="Revenue Operations"
                      additionalClassNames="h-[19.5px] w-[137.047px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <Wrapper additionalClassNames="w-[122.703px]">{`Founders & Execs`}</Wrapper>
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Operations" additionalClassNames="h-[19.5px] w-[80.609px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <Wrapper additionalClassNames="w-[91.797px]">{`IT & Security`}</Wrapper>
                  </div>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[664.66px] top-0 w-[138.172px]"
                data-name="Container"
              >
                <HText1 text="Resources" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[160.75px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Blog" additionalClassNames="h-[19.5px] w-[40.016px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText
                      text="Documentation"
                      additionalClassNames="h-[19.5px] w-[106.875px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Guides" additionalClassNames="h-[19.5px] w-[55.406px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Webinars" additionalClassNames="h-[19.5px] w-[69.969px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText
                      text="Case Studies"
                      additionalClassNames="h-[19.5px] w-[93.422px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Newsletter" additionalClassNames="h-[19.5px] w-[79.531px]" />
                  </div>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[830.83px] top-0 w-[138.172px]"
                data-name="Container"
              >
                <HText1 text="Company" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[132.5px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Contact" additionalClassNames="h-[19.5px] w-[61.438px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Pricing" additionalClassNames="h-[19.5px] w-[55.359px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Support" additionalClassNames="h-[19.5px] w-[62.203px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Legal" additionalClassNames="h-[19.5px] w-[45.5px]" />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonText text="Careers" additionalClassNames="h-[19.5px] w-[60.625px]" />
                  </div>
                </div>
              </div>
            </div>
            <div
              className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[117.5px] items-start left-[28px] pb-px pt-[29px] px-[29px] rounded-[14px] top-[340.25px] w-[969px]"
              data-name="Container"
            >
              <div
                aria-hidden="true"
                className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[14px]"
              />
              <div
                className="content-stretch flex gap-[17.5px] h-[59.5px] items-center relative shrink-0 w-full"
                data-name="Container"
              >
                <div
                  className="flex-[1_0_0] h-[59.5px] min-h-px min-w-px relative"
                  data-name="Container"
                >
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[3.5px] items-start relative size-full">
                    <div className="h-[21px] relative shrink-0 w-full" data-name="h3">
                      <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[21px] left-0 not-italic text-[14px] text-white top-0 tracking-[-0.1504px] whitespace-nowrap">
                        Stay in the Intelligence Loop
                      </p>
                    </div>
                    <div className="h-[35px] relative shrink-0 w-full" data-name="p">
                      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[17.5px] left-0 not-italic text-[12.25px] text-[rgba(255,255,255,0.4)] top-0 tracking-[-0.0179px] w-[535px]">
                        Weekly insights on integration intelligence, product updates, and best
                        practices. Join 2,400+ subscribers.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="h-[37px] relative shrink-0 w-[317.609px]" data-name="form">
                  <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[7px] items-start relative size-full">
                    <div
                      className="bg-[rgba(255,255,255,0.1)] flex-[1_0_0] h-[37px] min-h-px min-w-px relative rounded-[7px]"
                      data-name="input"
                    >
                      <div className="flex flex-row items-center overflow-clip rounded-[inherit] size-full">
                        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center px-[14px] py-[8.75px] relative size-full">
                          <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[12.25px] text-[rgba(255,255,255,0.25)] tracking-[-0.0179px] whitespace-nowrap">
                            you@company.com
                          </p>
                        </div>
                      </div>
                      <div
                        aria-hidden="true"
                        className="absolute border border-[rgba(255,255,255,0.1)] border-solid inset-0 pointer-events-none rounded-[7px]"
                      />
                    </div>
                    <div
                      className="bg-[#f54476] h-[37px] relative rounded-[7px] shrink-0 w-[114.609px]"
                      data-name="button"
                    >
                      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                        <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[17.5px] left-[49px] not-italic text-[12.25px] text-center text-white top-[9.75px] tracking-[-0.0179px] whitespace-nowrap">{`Subscribe `}</p>
                        <div
                          className="absolute left-[84.86px] size-[12.25px] top-[12.38px]"
                          data-name="ArrowRight"
                        >
                          <svg
                            className="absolute block size-full"
                            fill="none"
                            preserveAspectRatio="none"
                            viewBox="0 0 12.25 12.25"
                          >
                            <g id="ArrowRight">
                              <path
                                d="M2.55208 6.125H9.69792"
                                id="Vector"
                                stroke="var(--stroke-0, white)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.02083"
                              />
                              <path
                                d={svgPaths.p31808400}
                                id="Vector_2"
                                stroke="var(--stroke-0, white)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.02083"
                              />
                            </g>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="absolute content-stretch flex h-[45.5px] items-center justify-between left-[28px] pt-px top-[499.75px] w-[969px]"
              data-name="Container"
            >
              <div
                aria-hidden="true"
                className="absolute border-[rgba(255,255,255,0.05)] border-solid border-t inset-0 pointer-events-none"
              />
              <div className="h-[16.5px] relative shrink-0 w-[415.719px]" data-name="Container">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <PText1
                    text="© 2026 IntegrateWise Inc."
                    additionalClassNames="left-0 w-[192.906px]"
                  />
                  <PText1
                    text="San Francisco · Bangalore"
                    additionalClassNames="left-[213.91px] w-[201.813px]"
                  />
                </div>
              </div>
              <div className="h-[16.5px] relative shrink-0 w-[272.266px]" data-name="Container">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <div className="absolute h-[16.5px] left-0 top-0 w-[57.375px]" data-name="button">
                    <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[29px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
                      Privacy
                    </p>
                  </div>
                  <div
                    className="absolute h-[16.5px] left-[74.88px] top-0 w-[44.969px]"
                    data-name="button"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[22px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
                      Terms
                    </p>
                  </div>
                  <div
                    className="absolute h-[16.5px] left-[137.34px] top-0 w-[66.297px]"
                    data-name="button"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[33.5px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
                      Security
                    </p>
                  </div>
                  <div
                    className="absolute h-[16.5px] left-[221.14px] top-0 w-[51.125px]"
                    data-name="button"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[26px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
                      Status
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="absolute bg-white h-[1486.828px] left-0 overflow-clip top-0 w-[1025px]"
            data-name="section"
          >
            <div
              className="absolute h-[1486.828px] left-0 opacity-20 top-0 w-[1025px]"
              data-name="div"
            >
              <div
                className="absolute blur-[120px] left-[102.5px] rounded-[33554400px] size-[400px] top-[148.67px]"
                data-name="Container"
              />
              <div
                className="absolute bg-[#f54476] blur-[120px] left-[521.25px] rounded-[33554400px] size-[350px] top-[988.16px]"
                data-name="Container"
              />
            </div>
            <div className="absolute h-[1304.828px] left-0 top-[112px] w-[1025px]" data-name="div">
              <div
                className="absolute h-[539.484px] left-[120.5px] top-0 w-[784px]"
                data-name="motion.div"
              >
                <div
                  className="absolute h-[21px] left-[269.28px] rounded-[33554400px] top-[1.5px] w-[245.422px]"
                  data-name="span"
                >
                  <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[14px] left-[123px] not-italic text-[#0f172b] text-[10.5px] text-center top-[3.5px] tracking-[1.1423px] uppercase whitespace-nowrap">
                    THE STORY OF EFFORTLESS WORK
                  </p>
                </div>
                <div
                  className="absolute font-['Inter:Black',sans-serif] font-black h-[277.172px] leading-[92.4px] left-0 not-italic text-[84px] text-center top-[50.5px] tracking-[-2.1px] w-[784px]"
                  data-name="h1"
                >
                  <p className="-translate-x-1/2 absolute left-[392.31px] text-[#0f172b] top-px whitespace-nowrap">{`Work Isn't Hard.`}</p>
                  <p className="-translate-x-1/2 absolute left-[392.19px] text-[#f54476] top-[93.39px] w-[686px]">
                    Fragmented Work Is.
                  </p>
                </div>
                <div
                  className="absolute h-[85.313px] left-[98px] top-[355.67px] w-[588px]"
                  data-name="p"
                >
                  <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[294.34px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[579px]">
                    You bounce between CRM, billing, support, Slack, email, docs, dashboards, and AI
                    tools — not to do work, but to rebuild context for one decision. IntegrateWise
                    stops the plumbing.
                  </p>
                </div>
                <div
                  className="absolute content-stretch flex gap-[14px] h-[63.5px] items-center justify-center left-0 top-[475.98px] w-[784px]"
                  data-name="div"
                >
                  <div
                    className="bg-[#f54476] h-[59.5px] relative rounded-[33554400px] shadow-[0px_25px_50px_0px_rgba(245,68,118,0.3)] shrink-0 w-[271.359px]"
                    data-name="button"
                  >
                    <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[120px] not-italic text-[15.75px] text-center text-white top-[17.5px] tracking-[-0.2922px] whitespace-nowrap">{`STOP THE PLUMBING `}</p>
                      <Wrapper5 additionalClassNames="absolute left-[215.36px] top-[19.25px]">
                        <g id="ArrowRight">
                          <path
                            d="M4.375 10.5H16.625"
                            id="Vector"
                            stroke="var(--stroke-0, white)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                          <path
                            d={svgPaths.p1315f680}
                            id="Vector_2"
                            stroke="var(--stroke-0, white)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                        </g>
                      </Wrapper5>
                    </div>
                  </div>
                  <div
                    className="bg-white h-[63.5px] relative rounded-[33554400px] shrink-0 w-[250.484px]"
                    data-name="button"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute border-2 border-[#e2e8f0] border-solid inset-0 pointer-events-none rounded-[33554400px]"
                    />
                    <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                      <div
                        className="absolute left-[37px] size-[17.5px] top-[23px]"
                        data-name="Play"
                      >
                        <svg
                          className="absolute block size-full"
                          fill="none"
                          preserveAspectRatio="none"
                          viewBox="0 0 17.5 17.5"
                        >
                          <g id="Play">
                            <path
                              d={svgPaths.p2b8fde80}
                              fill="var(--fill-0, #0F172B)"
                              id="Vector"
                              stroke="var(--stroke-0, #0F172B)"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.45833"
                            />
                          </g>
                        </svg>
                      </div>
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[139.5px] not-italic text-[#0f172b] text-[15.75px] text-center top-[19.5px] tracking-[-0.2922px] whitespace-nowrap">{` SEE THE PROBLEM`}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[42px] h-[84px] items-start left-[28px] top-[1220.83px] w-[969px]"
                data-name="Container"
              >
                <div className="h-[14px] relative shrink-0 w-full" data-name="p">
                  <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[14px] left-[484px] not-italic text-[#90a1b9] text-[10.5px] text-center top-0 tracking-[2.1923px] uppercase whitespace-nowrap">
                    CONNECTS TO YOUR EXISTING TOOLS
                  </p>
                </div>
                <div className="h-[28px] opacity-30 relative shrink-0 w-full" data-name="Container">
                  <ContainerText1
                    text="Salesforce"
                    additionalClassNames="left-[105.02px] w-[99.734px]"
                  />
                  <ContainerText1
                    text="HubSpot"
                    additionalClassNames="left-[274.75px] w-[83.813px]"
                  />
                  <ContainerText1
                    text="Zendesk"
                    additionalClassNames="left-[428.56px] w-[81.625px]"
                  />
                  <ContainerText1
                    text="Stripe"
                    additionalClassNames="left-[580.19px] w-[56.797px]"
                  />
                  <ContainerText1
                    text="Slack"
                    additionalClassNames="left-[706.98px] w-[51.641px]"
                  />
                  <ContainerText1 text="Jira" additionalClassNames="left-[828.63px] w-[35.344px]" />
                </div>
              </div>
              <div
                className="absolute bg-[rgba(255,255,255,0.5)] border border-[rgba(255,255,255,0.5)] border-solid h-[513.344px] left-[64.5px] overflow-clip rounded-[32px] top-[595.48px] w-[896px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[483.344px] left-[14px] rounded-[24px] top-[14px] w-[866px]"
                  data-name="img"
                >
                  <img
                    alt=""
                    className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[24px] size-full"
                    src={imgImg}
                  />
                </div>
                <div
                  className="absolute bg-white content-stretch flex flex-col h-[72px] items-start left-[-28px] pb-px pt-[15px] px-[15px] rounded-[14px] top-[76.69px] w-[212.484px]"
                  data-name="Container"
                >
                  <div
                    aria-hidden="true"
                    className="absolute border border-[#f1f5f9] border-solid inset-0 pointer-events-none rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)]"
                  />
                  <div
                    className="content-stretch flex gap-[10.5px] h-[42px] items-center relative shrink-0 w-full"
                    data-name="Container"
                  >
                    <Wrapper3 additionalClassNames="rounded-[11px] size-[42px]">
                      <Wrapper5 additionalClassNames="relative shrink-0">
                        <g clipPath="url(#clip0_2076_1523)" id="Layers">
                          <path
                            d={svgPaths.p35dbe0f0}
                            id="Vector"
                            stroke="var(--stroke-0, #0F172B)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                          <path
                            d={svgPaths.p2ebf4080}
                            id="Vector_2"
                            stroke="var(--stroke-0, #0F172B)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                          <path
                            d={svgPaths.p2680c200}
                            id="Vector_3"
                            stroke="var(--stroke-0, #0F172B)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_2076_1523">
                            <rect fill="white" height="21" width="21" />
                          </clipPath>
                        </defs>
                      </Wrapper5>
                    </Wrapper3>
                    <Container>
                      <ContainerText2 text="Fragments Unified" />
                      <ContainerText3 text="12 tools" />
                    </Container>
                  </div>
                </div>
                <div
                  className="absolute bg-white content-stretch flex flex-col h-[72px] items-start left-[768.45px] pb-px pt-[15px] px-[15px] rounded-[14px] top-[337.08px] w-[153.547px]"
                  data-name="Container"
                >
                  <div
                    aria-hidden="true"
                    className="absolute border border-[#f1f5f9] border-solid inset-0 pointer-events-none rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)]"
                  />
                  <div
                    className="content-stretch flex gap-[10.5px] h-[42px] items-center relative shrink-0 w-full"
                    data-name="Container"
                  >
                    <Wrapper3 additionalClassNames="bg-[rgba(245,68,118,0.1)] rounded-[11px] size-[42px]">
                      <Wrapper5 additionalClassNames="relative shrink-0">
                        <g clipPath="url(#clip0_2076_1442)" id="Sparkles">
                          <path
                            d={svgPaths.p265236f0}
                            id="Vector"
                            stroke="var(--stroke-0, #F54476)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                          <path
                            d="M17.5 2.625V6.125"
                            id="Vector_2"
                            stroke="var(--stroke-0, #F54476)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                          <path
                            d="M19.25 4.375H15.75"
                            id="Vector_3"
                            stroke="var(--stroke-0, #F54476)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                          <path
                            d="M3.5 14.875V16.625"
                            id="Vector_4"
                            stroke="var(--stroke-0, #F54476)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                          <path
                            d="M4.375 15.75H2.625"
                            id="Vector_5"
                            stroke="var(--stroke-0, #F54476)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.75"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_2076_1442">
                            <rect fill="white" height="21" width="21" />
                          </clipPath>
                        </defs>
                      </Wrapper5>
                    </Wrapper3>
                    <Container>
                      <ContainerText2 text="AI Memory" />
                      <ContainerText3 text="Active" />
                    </Container>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="absolute h-[1579.656px] left-0 overflow-clip top-[4060.27px] w-[1025px]"
            data-name="section"
          >
            <div
              className="absolute h-[1579.656px] left-0 opacity-10 top-0 w-[1025px]"
              data-name="div"
            >
              <div
                className="absolute blur-[150px] left-[256.25px] rounded-[33554400px] size-[500px] top-[394.91px]"
                data-name="Container"
              />
              <div
                className="absolute bg-[#f54476] blur-[150px] left-[268.75px] rounded-[33554400px] size-[500px] top-[684.75px]"
                data-name="Container"
              />
            </div>
            <div
              className="absolute content-stretch flex flex-col gap-[84px] h-[1355.656px] items-start left-0 px-[28px] top-[112px] w-[1025px]"
              data-name="div"
            >
              <div className="h-[155.313px] relative shrink-0 w-full" data-name="Container">
                <div className="absolute h-[42px] left-0 top-0 w-[969px]" data-name="h2">
                  <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[42px] left-[484.81px] not-italic text-[42px] text-center text-white top-px tracking-[-0.6809px] uppercase whitespace-nowrap">
                    Where Work Actually Happens
                  </p>
                </div>
                <div
                  className="absolute h-[85.313px] left-[190.5px] top-[70px] w-[588px]"
                  data-name="p"
                >
                  <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[294.34px] not-italic text-[17.5px] text-[rgba(255,255,255,0.6)] text-center top-[-1px] tracking-[-0.4358px] w-[550px]">{`IntegrateWise isn't a background sync tool. It's where teams work. Intelligence surfaces wherever you are — with evidence and approval gates.`}</p>
                </div>
              </div>
              <div className="h-[1116.344px] shrink-0 w-full" data-name="Container" />
            </div>
          </div>
        </div>
      </div>
      <div
        className="absolute left-0 size-0 top-[840px]"
        data-name="Grammarly-desktop-integration"
      />
      <div
        className="absolute bg-[#1e2a4a] content-stretch flex flex-col gap-[35px] h-[786px] items-start left-[554.5px] pb-px pt-[36px] px-[36px] rounded-[40px] top-[3140.77px] w-[442.5px]"
        data-name="div"
      >
        <div
          aria-hidden="true"
          className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[40px] shadow-[0px_25px_50px_0px_rgba(30,42,74,0.4)]"
        />
        <div
          className="content-stretch flex gap-[10.5px] h-[15px] items-center relative shrink-0 w-full"
          data-name="Container"
        >
          <div className="h-[15px] relative shrink-0 w-[32px]" data-name="svg">
            <svg
              className="absolute block size-full"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 32 15"
            >
              <g clipPath="url(#clip0_2076_1486)" id="svg">
                <path d={svgPaths.p3da46780} fill="var(--fill-0, #3F5185)" id="Vector" />
                <path d={svgPaths.p1e618c00} fill="var(--fill-0, #1E2A4A)" id="Vector_2" />
                <path d={svgPaths.p561c9f0} fill="var(--fill-0, #3F5185)" id="Vector_3" />
                <path d={svgPaths.p3e081280} fill="var(--fill-0, #F54476)" id="Vector_4" />
              </g>
              <defs>
                <clipPath id="clip0_2076_1486">
                  <rect fill="white" height="15" width="32" />
                </clipPath>
              </defs>
            </svg>
          </div>
          <div className="h-[14px] relative shrink-0 w-[176.688px]" data-name="span">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
              <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[14px] left-0 not-italic text-[10.5px] text-[rgba(255,255,255,0.3)] top-0 tracking-[3.2423px] uppercase whitespace-nowrap">
                INTELLIGENCE LAYER
              </p>
            </div>
          </div>
        </div>
        <div className="h-[664px] shrink-0 w-full" data-name="Container" />
      </div>
      <div
        className="absolute bg-[rgba(255,255,255,0.95)] content-stretch flex flex-col h-[56px] items-start left-0 pb-px pt-[10.5px] px-[28px] top-[402px] w-[1025px]"
        data-name="nav"
      >
        <div
          aria-hidden="true"
          className="absolute border-[#f1f5f9] border-b border-solid inset-0 pointer-events-none shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.1)]"
        />
        <div
          className="content-stretch flex h-[34px] items-center justify-between relative shrink-0 w-full"
          data-name="div"
        >
          <div className="h-[24.5px] relative shrink-0 w-[179.547px]" data-name="Container">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[8.75px] items-center relative size-full">
              <Svg>
                <g clipPath="url(#clip0_2076_1436)" id="svg">
                  <path d={svgPaths.p2a321200} fill="var(--fill-0, #3F5185)" id="Vector" />
                  <path d={svgPaths.p89b7f00} fill="var(--fill-0, #1E2A4A)" id="Vector_2" />
                  <path d={svgPaths.p3e2c2900} fill="var(--fill-0, #3F5185)" id="Vector_3" />
                  <path d={svgPaths.p1672ab80} fill="var(--fill-0, #F54476)" id="Vector_4" />
                </g>
                <defs>
                  <clipPath id="clip0_2076_1436">
                    <rect fill="white" height="17" width="36" />
                  </clipPath>
                </defs>
              </Svg>
              <div className="flex-[1_0_0] h-[24.5px] min-h-px min-w-px relative" data-name="span">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[0] left-0 not-italic text-[#1e2a4a] text-[17.5px] top-[-1px] tracking-[-1.3108px] uppercase whitespace-nowrap">
                    <span className="leading-[24.5px]">Integrate</span>
                    <span className="leading-[24.5px] text-[#f54476]">Wise</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="h-[34px] relative shrink-0 w-[739.719px]" data-name="Container">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
              <div
                className="absolute bg-[#1e2a4a] h-[34px] left-[569.33px] rounded-[33554400px] top-0 w-[170.391px]"
                data-name="button"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[85px] not-italic text-[11px] text-center text-white top-[8.75px] tracking-[1.7145px] uppercase whitespace-nowrap">
                  Request Access
                </p>
              </div>
              <div
                className="absolute h-[30.5px] left-0 rounded-[33554400px] top-[1.75px] w-[111.016px]"
                data-name="button"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[49px] not-italic text-[#1e2a4a] text-[11px] text-center top-[7px] tracking-[1.7145px] uppercase whitespace-nowrap">
                  Product
                </p>
                <ChevronDown additionalClassNames="left-[86.52px]" />
              </div>
              <div
                className="absolute h-[30.5px] left-[112.77px] rounded-[33554400px] top-[1.75px] w-[125.547px]"
                data-name="button"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[56.5px] not-italic text-[#1e2a4a] text-[11px] text-center top-[7px] tracking-[1.7145px] uppercase whitespace-nowrap">
                  Solutions
                </p>
                <ChevronDown additionalClassNames="left-[101.05px]" />
              </div>
              <div
                className="absolute h-[30.5px] left-[240.06px] rounded-[33554400px] top-[1.75px] w-[128.406px]"
                data-name="button"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[57px] not-italic text-[#1e2a4a] text-[11px] text-center top-[7px] tracking-[1.7145px] uppercase whitespace-nowrap">
                  Resources
                </p>
                <ChevronDown additionalClassNames="left-[103.91px]" />
              </div>
              <ButtonText1 text="Pricing" additionalClassNames="left-[370.22px] w-[88.828px]" />
              <ButtonText1 text="Contact" additionalClassNames="left-[460.8px] w-[96.281px]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
