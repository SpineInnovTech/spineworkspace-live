import clsx from "clsx";
import svgPaths from "./svg-cjfervywfm";
type ContainerProps = {
  additionalClassNames?: string;
};

function Container({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<ContainerProps>) {
  return (
    <div className={clsx("bg-white relative rounded-[14px] shrink-0 w-full", additionalClassNames)}>
      <div
        aria-hidden="true"
        className="absolute border border-[#f3f4f6] border-solid inset-0 pointer-events-none rounded-[14px]"
      />
      <div className="content-stretch flex flex-col gap-[12px] items-start pb-px pt-[21px] px-[21px] relative size-full">
        {children}
      </div>
    </div>
  );
}
type Wrapper2Props = {
  additionalClassNames?: string;
};

function Wrapper2({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper2Props>) {
  return (
    <div className={clsx("relative shrink-0", additionalClassNames)}>
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        {children}
      </div>
    </div>
  );
}
type Wrapper1Props = {
  additionalClassNames?: string;
};

function Wrapper1({ children, additionalClassNames = "" }: React.PropsWithChildren<Wrapper1Props>) {
  return (
    <div className={additionalClassNames}>
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 16 16"
      >
        {children}
      </svg>
    </div>
  );
}
type WrapperProps = {
  additionalClassNames?: string;
};

function Wrapper({ children, additionalClassNames = "" }: React.PropsWithChildren<WrapperProps>) {
  return (
    <Wrapper1 additionalClassNames={clsx("size-[16px]", additionalClassNames)}>{children}</Wrapper1>
  );
}
type DeptIconProps = {
  additionalClassNames?: string;
};

function DeptIcon({ children, additionalClassNames = "" }: React.PropsWithChildren<DeptIconProps>) {
  return (
    <Wrapper1 additionalClassNames={clsx("absolute left-[16px] size-[16px]", additionalClassNames)}>
      <g id="dept.icon">{children}</g>
    </Wrapper1>
  );
}
type LinkTextProps = {
  text: string;
  additionalClassNames?: string;
};

function LinkText({ text, additionalClassNames = "" }: LinkTextProps) {
  return (
    <div className={clsx("h-[37px] relative shrink-0", additionalClassNames)}>
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[16px] not-italic text-[#3d4f46] text-[14px] top-[8px] whitespace-nowrap">
          {text}
        </p>
      </div>
    </div>
  );
}
type Text1Props = {
  text: string;
  additionalClassNames?: string;
};

function Text1({ text, additionalClassNames = "" }: Text1Props) {
  return (
    <div className={clsx("h-[19.5px] relative", additionalClassNames)}>
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[19.5px] left-0 not-italic text-[#8a9990] text-[13px] top-0 whitespace-nowrap">
          {text}
        </p>
      </div>
    </div>
  );
}
type LiTextProps = {
  text: string;
};

function LiText({ text }: LiTextProps) {
  return (
    <div className="h-[24px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[19.5px] left-0 not-italic text-[#5f7268] text-[13px] top-[2px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type TextProps = {
  text: string;
};

function Text({ text }: TextProps) {
  return (
    <div className="h-[19.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[19.5px] left-0 not-italic text-[#0f1a15] text-[13px] top-0 whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type SpanText1Props = {
  text: string;
  additionalClassNames?: string;
};

function SpanText1({ text, additionalClassNames = "" }: SpanText1Props) {
  return (
    <div className={clsx("h-[21px] relative shrink-0", additionalClassNames)}>
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[21px] left-0 not-italic text-[#0f1a15] text-[14px] top-0 whitespace-nowrap">
          {text}
        </p>
      </div>
    </div>
  );
}
type SpanTextProps = {
  text: string;
  additionalClassNames?: string;
};

function SpanText({ text, additionalClassNames = "" }: SpanTextProps) {
  return (
    <div className={clsx("absolute h-[22.5px] left-[26px] top-0", additionalClassNames)}>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.5px] left-0 not-italic text-[#3d4f46] text-[15px] top-[-2px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}

function CheckCircle() {
  return (
    <Wrapper additionalClassNames="absolute left-0 top-[2px]">
      <g clipPath="url(#clip0_2087_368)" id="CheckCircle2">
        <path
          d={svgPaths.p39ee6532}
          id="Vector"
          stroke="var(--stroke-0, #10B981)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.33333"
        />
        <path
          d={svgPaths.p17134c00}
          id="Vector_2"
          stroke="var(--stroke-0, #10B981)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.33333"
        />
      </g>
      <defs>
        <clipPath id="clip0_2087_368">
          <rect fill="white" height="16" width="16" />
        </clipPath>
      </defs>
    </Wrapper>
  );
}

export default function DesignIntegrateWiseUiUxSystem() {
  return (
    <div className="bg-white relative size-full" data-name="Design IntegrateWise UI/UX System">
      <div
        className="absolute bg-white content-stretch flex flex-col h-[904px] items-start left-0 top-0 w-[1549px]"
        data-name="div"
      >
        <div className="h-[2069.125px] relative shrink-0 w-full" data-name="Main Content">
          <div
            className="absolute h-[224.25px] left-[166.5px] top-[140px] w-[1216px]"
            data-name="motion.div"
          >
            <div className="absolute h-[19.5px] left-0 top-0 w-[1216px]" data-name="span">
              <p className="-translate-x-1/2 absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[19.5px] left-[608.89px] not-italic text-[#059669] text-[13px] text-center top-0 tracking-[0.52px] whitespace-nowrap">
                USE CASES
              </p>
            </div>
            <div
              className="absolute font-['Inter:Bold',sans-serif] font-bold h-[114.375px] leading-[57.2px] left-0 not-italic text-[52px] text-center top-[35.5px] tracking-[-1.56px] w-[1216px] whitespace-nowrap"
              data-name="h1"
            >
              <p className="-translate-x-1/2 absolute left-[608.14px] text-[#0f1a15] top-[-1px]">
                One platform.
              </p>
              <p className="-translate-x-1/2 absolute left-[608.73px] text-[#059669] top-[56.19px]">
                Every department.
              </p>
            </div>
            <div
              className="absolute h-[54.375px] left-[348px] top-[169.88px] w-[520px]"
              data-name="p"
            >
              <p className="-translate-x-1/2 absolute font-['Inter:Regular',sans-serif] font-normal leading-[27.2px] left-[260.11px] not-italic text-[#5f7268] text-[17px] text-center top-0 w-[481px]">
                IntegrateWise adapts to how each team works — same Unified Intelligence Layer,
                different views, tailored intelligence.
              </p>
            </div>
          </div>
          <div
            className="absolute content-stretch flex flex-col gap-[48px] h-[586px] items-start left-[134.5px] px-[32px] top-[444.25px] w-[1280px]"
            data-name="Section"
          >
            <div className="h-[41.5px] relative shrink-0 w-full" data-name="motion.div">
              <div
                className="absolute bg-white border border-[#e5e7eb] border-solid h-[41.5px] left-[157.14px] rounded-[14px] top-0 w-[183.594px]"
                data-name="button"
              >
                <DeptIcon additionalClassNames="top-[11.75px]">
                  <path
                    d={svgPaths.p90824c0}
                    id="Vector"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d="M12 11.3333V6"
                    id="Vector_2"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d="M8.66667 11.3333V3.33333"
                    id="Vector_3"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d="M5.33333 11.3333V9.33333"
                    id="Vector_4"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                </DeptIcon>
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[103px] not-italic text-[#3d4f46] text-[13px] text-center top-[10px] whitespace-nowrap">
                  Revenue Operations
                </p>
              </div>
              <div
                className="absolute bg-white border border-[#e5e7eb] border-solid h-[41.5px] left-[348.73px] rounded-[14px] top-0 w-[175.047px]"
                data-name="button"
              >
                <DeptIcon additionalClassNames="top-[11.75px]">
                  <path
                    d={svgPaths.p13f2e300}
                    id="Vector"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d={svgPaths.p2eb82d00}
                    id="Vector_2"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                </DeptIcon>
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[99.5px] not-italic text-[#3d4f46] text-[13px] text-center top-[10px] whitespace-nowrap">
                  Customer Success
                </p>
              </div>
              <div
                className="absolute bg-white border border-[#e5e7eb] border-solid h-[41.5px] left-[531.78px] rounded-[14px] top-0 w-[91.703px]"
                data-name="button"
              >
                <Wrapper additionalClassNames="absolute left-[16px] top-[11.75px]">
                  <g clipPath="url(#clip0_2087_321)" id="dept.icon">
                    <path
                      d={svgPaths.p39ee6532}
                      id="Vector"
                      stroke="var(--stroke-0, #3D4F46)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.33333"
                    />
                    <path
                      d={svgPaths.p245eb100}
                      id="Vector_2"
                      stroke="var(--stroke-0, #3D4F46)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.33333"
                    />
                    <path
                      d={svgPaths.p18635ff0}
                      id="Vector_3"
                      stroke="var(--stroke-0, #3D4F46)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.33333"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_2087_321">
                      <rect fill="white" height="16" width="16" />
                    </clipPath>
                  </defs>
                </Wrapper>
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[57px] not-italic text-[#3d4f46] text-[13px] text-center top-[10px] whitespace-nowrap">
                  Sales
                </p>
              </div>
              <div
                className="absolute bg-white border border-[#e5e7eb] border-solid h-[41.5px] left-[631.48px] rounded-[14px] top-0 w-[120.672px]"
                data-name="button"
              >
                <DeptIcon additionalClassNames="top-[11.75px]">
                  <path
                    d={svgPaths.p3783f000}
                    id="Vector"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d={svgPaths.p2538080}
                    id="Vector_2"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                </DeptIcon>
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[71.5px] not-italic text-[#3d4f46] text-[13px] text-center top-[10px] whitespace-nowrap">
                  Marketing
                </p>
              </div>
              <div
                className="absolute bg-[#059669] h-[41.5px] left-[760.16px] rounded-[14px] shadow-[0px_10px_15px_0px_rgba(5,150,105,0.2),0px_4px_6px_0px_rgba(5,150,105,0.2)] top-0 w-[104.766px]"
                data-name="button"
              >
                <DeptIcon additionalClassNames="top-[12.75px]">
                  <path
                    d={svgPaths.p26265d80}
                    id="Vector"
                    stroke="var(--stroke-0, white)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d={svgPaths.p2bf2d100}
                    id="Vector_2"
                    stroke="var(--stroke-0, white)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d={svgPaths.pd918280}
                    id="Vector_3"
                    stroke="var(--stroke-0, white)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d={svgPaths.pcbc4a80}
                    id="Vector_4"
                    stroke="var(--stroke-0, white)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                </DeptIcon>
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[64.5px] not-italic text-[13px] text-center text-white top-[11px] whitespace-nowrap">
                  Product
                </p>
              </div>
              <div
                className="absolute bg-white border border-[#e5e7eb] border-solid h-[41.5px] left-[872.92px] rounded-[14px] top-0 w-[185.922px]"
                data-name="button"
              >
                <DeptIcon additionalClassNames="top-[11.75px]">
                  <path
                    d={svgPaths.p18993c00}
                    id="Vector"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d="M8 14.6667V8"
                    id="Vector_2"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d={svgPaths.p14df0fc0}
                    id="Vector_3"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                  <path
                    d="M5 2.84667L11 6.28"
                    id="Vector_4"
                    stroke="var(--stroke-0, #3D4F46)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.33333"
                  />
                </DeptIcon>
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[104px] not-italic text-[#3d4f46] text-[13px] text-center top-[10px] whitespace-nowrap">
                  Business Operations
                </p>
              </div>
            </div>
            <div
              className="gap-x-[64px] gap-y-[64px] grid grid-cols-[repeat(2,minmax(0,1fr))] grid-rows-[repeat(1,minmax(0,1fr))] h-[496.5px] relative shrink-0 w-full"
              data-name="Container"
            >
              <div
                className="col-1 h-[471.781px] justify-self-stretch relative row-1 shrink-0"
                data-name="Container"
              >
                <div
                  className="absolute content-stretch flex gap-[12px] h-[40px] items-center left-0 top-0 w-[576px]"
                  data-name="Container"
                >
                  <Wrapper2 additionalClassNames="bg-[#ecfdf5] rounded-[14px] size-[40px]">
                    <div className="relative shrink-0 size-[20px]" data-name="active.icon">
                      <svg
                        className="absolute block size-full"
                        fill="none"
                        preserveAspectRatio="none"
                        viewBox="0 0 20 20"
                      >
                        <g id="active.icon">
                          <path
                            d={svgPaths.p32186a00}
                            id="Vector"
                            stroke="var(--stroke-0, #059669)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.66667"
                          />
                          <path
                            d={svgPaths.p3158cb00}
                            id="Vector_2"
                            stroke="var(--stroke-0, #059669)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.66667"
                          />
                          <path
                            d={svgPaths.pbb8dfc0}
                            id="Vector_3"
                            stroke="var(--stroke-0, #059669)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.66667"
                          />
                          <path
                            d={svgPaths.p30d40500}
                            id="Vector_4"
                            stroke="var(--stroke-0, #059669)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.66667"
                          />
                        </g>
                      </svg>
                    </div>
                  </Wrapper2>
                  <div className="h-[36px] relative shrink-0 w-[90.766px]" data-name="h2">
                    <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                      <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[36px] left-0 not-italic text-[#0f1a15] text-[24px] top-[-1px] tracking-[-0.24px] whitespace-nowrap">
                        Product
                      </p>
                    </div>
                  </div>
                </div>
                <div className="absolute h-[52.781px] left-0 top-[56px] w-[576px]" data-name="p">
                  <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[26.4px] left-0 not-italic text-[#5f7268] text-[16px] top-[-1px] w-[576px]">
                    See which features drive activation, expansion, and retention. Prioritize your
                    roadmap based on real customer behavior, not assumptions.
                  </p>
                </div>
                <div
                  className="absolute h-[100px] left-0 top-[140.78px] w-[576px]"
                  data-name="Container"
                >
                  <div
                    className="absolute bg-[#ecfdf5] content-stretch flex flex-col gap-[4px] h-[100px] items-start left-0 pt-[16px] px-[16px] rounded-[14px] top-0 w-[181.328px]"
                    data-name="Container"
                  >
                    <div className="h-[28px] relative shrink-0 w-full" data-name="span">
                      <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[28px] left-[74.23px] not-italic text-[#059669] text-[28px] text-center top-0 whitespace-nowrap">
                        89%
                      </p>
                    </div>
                    <div className="h-[18px] relative shrink-0 w-full" data-name="span">
                      <p className="-translate-x-1/2 absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-[74.98px] not-italic text-[#5f7268] text-[12px] text-center top-0 whitespace-nowrap">
                        Feature insight accuracy
                      </p>
                    </div>
                  </div>
                  <div
                    className="absolute bg-[#ecfdf5] content-stretch flex flex-col gap-[4px] h-[100px] items-start left-[197.33px] pt-[16px] px-[16px] rounded-[14px] top-0 w-[181.328px]"
                    data-name="Container"
                  >
                    <div className="h-[28px] relative shrink-0 w-full" data-name="span">
                      <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[28px] left-[74.33px] not-italic text-[#059669] text-[28px] text-center top-0 whitespace-nowrap">
                        2.3x
                      </p>
                    </div>
                    <div className="h-[18px] relative shrink-0 w-full" data-name="span">
                      <p className="-translate-x-1/2 absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-[75.2px] not-italic text-[#5f7268] text-[12px] text-center top-0 whitespace-nowrap">
                        Faster adoption cycles
                      </p>
                    </div>
                  </div>
                  <div
                    className="absolute bg-[#ecfdf5] content-stretch flex flex-col gap-[4px] h-[100px] items-start left-[394.66px] pt-[16px] px-[16px] rounded-[14px] top-0 w-[181.328px]"
                    data-name="Container"
                  >
                    <div className="h-[28px] relative shrink-0 w-full" data-name="span">
                      <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[28px] left-[75.14px] not-italic text-[#059669] text-[28px] text-center top-0 whitespace-nowrap">
                        56%
                      </p>
                    </div>
                    <div className="h-[36px] relative shrink-0 w-full" data-name="span">
                      <p className="-translate-x-1/2 absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-[74.67px] not-italic text-[#5f7268] text-[12px] text-center top-0 w-[114px]">
                        Reduction in feature churn
                      </p>
                    </div>
                  </div>
                </div>
                <div
                  className="absolute content-stretch flex flex-col gap-[12px] h-[126px] items-start left-0 top-[272.78px] w-[576px]"
                  data-name="ul"
                >
                  <div className="h-[22.5px] relative shrink-0 w-full" data-name="li">
                    <CheckCircle />
                    <SpanText
                      text="Feature adoption and usage analytics"
                      additionalClassNames="w-[265.281px]"
                    />
                  </div>
                  <div className="h-[22.5px] relative shrink-0 w-full" data-name="li">
                    <CheckCircle />
                    <SpanText
                      text="Activation funnel tracking by segment"
                      additionalClassNames="w-[268.359px]"
                    />
                  </div>
                  <div className="h-[22.5px] relative shrink-0 w-full" data-name="li">
                    <CheckCircle />
                    <SpanText
                      text="Usage-to-revenue correlation analysis"
                      additionalClassNames="w-[272px]"
                    />
                  </div>
                  <div className="h-[22.5px] relative shrink-0 w-full" data-name="li">
                    <CheckCircle />
                    <SpanText
                      text="Feedback loop from CS and support tickets"
                      additionalClassNames="w-[307.125px]"
                    />
                  </div>
                </div>
                <div
                  className="absolute bg-[#059669] h-[41px] left-0 rounded-[14px] top-[430.78px] w-[147.625px]"
                  data-name="Link"
                >
                  <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[21px] left-[24px] not-italic text-[14px] text-white top-[10px] whitespace-nowrap">{`Get started `}</p>
                  <Wrapper additionalClassNames="absolute left-[107.63px] top-[12.5px]">
                    <g id="ArrowRight">
                      <path
                        d="M3.33333 8H12.6667"
                        id="Vector"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.33333"
                      />
                      <path
                        d={svgPaths.p1d405500}
                        id="Vector_2"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.33333"
                      />
                    </g>
                  </Wrapper>
                </div>
              </div>
              <div
                className="bg-[#fafbfa] col-2 justify-self-stretch relative rounded-[16px] row-1 self-stretch shrink-0"
                data-name="Container"
              >
                <div
                  aria-hidden="true"
                  className="absolute border border-[#e5e7eb] border-solid inset-0 pointer-events-none rounded-[16px]"
                />
                <div className="content-stretch flex flex-col items-start pb-px pt-[41px] px-[41px] relative size-full">
                  <div
                    className="content-stretch flex flex-col gap-[16px] h-[414.5px] items-start relative shrink-0 w-full"
                    data-name="Container"
                  >
                    <Container additionalClassNames="h-[158px]">
                      <div
                        className="content-stretch flex h-[21px] items-center justify-between relative shrink-0 w-full"
                        data-name="Container"
                      >
                        <SpanText1 text="AI Recommendation" additionalClassNames="w-[136.031px]" />
                        <div
                          className="bg-[#fef3c6] h-[20.5px] relative rounded-[33554400px] shrink-0 w-[104.625px]"
                          data-name="span"
                        >
                          <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                            <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16.5px] left-[10px] not-italic text-[#bb4d00] text-[11px] top-[2px] whitespace-nowrap">
                              Pending Review
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="h-[39px] relative shrink-0 w-full" data-name="p">
                        <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[19.5px] left-0 not-italic text-[#5f7268] text-[13px] top-0 w-[450px]">{`"Account Acme Corp shows 3 risk signals. Recommend escalation to VP-level stakeholder engagement."`}</p>
                      </div>
                      <div
                        className="content-stretch flex gap-[8px] h-[32px] items-center relative shrink-0 w-full"
                        data-name="Container"
                      >
                        <div
                          className="bg-[#059669] h-[30px] relative rounded-[10px] shrink-0 w-[73.234px]"
                          data-name="Container"
                        >
                          <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                            <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[18px] left-[12px] not-italic text-[12px] text-white top-[6px] whitespace-nowrap">
                              Approve
                            </p>
                          </div>
                        </div>
                        <div
                          className="bg-white h-[32px] relative rounded-[10px] shrink-0 w-[62.25px]"
                          data-name="Container"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute border border-[#e5e7eb] border-solid inset-0 pointer-events-none rounded-[10px]"
                          />
                          <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                            <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[18px] left-[13px] not-italic text-[#5f7268] text-[12px] top-[7px] whitespace-nowrap">
                              Reject
                            </p>
                          </div>
                        </div>
                        <div
                          className="h-[30px] relative shrink-0 w-[100.344px]"
                          data-name="Container"
                        >
                          <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                            <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[18px] left-[8px] not-italic text-[#8a9990] text-[12px] top-[6px] whitespace-nowrap">
                              View Evidence
                            </p>
                          </div>
                        </div>
                      </div>
                    </Container>
                    <Container additionalClassNames="h-[139px]">
                      <div
                        className="content-stretch flex h-[21px] items-center justify-between relative shrink-0 w-full"
                        data-name="Container"
                      >
                        <SpanText1 text="Health Score Trend" additionalClassNames="w-[129.969px]" />
                        <div className="h-[19.5px] relative shrink-0 w-[44.016px]" data-name="span">
                          <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                            <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[19.5px] left-0 not-italic text-[#059669] text-[13px] top-0 whitespace-nowrap">
                              82/100
                            </p>
                          </div>
                        </div>
                      </div>
                      <div
                        className="content-stretch flex gap-[6px] h-[64px] items-end pr-[-0.016px] relative shrink-0 w-full"
                        data-name="Container"
                      >
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[41.594px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[37.109px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[46.078px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[51.188px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[48px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[52.469px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[49.906px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[54.391px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                        <div
                          className="bg-[#a7f3d0] flex-[1_0_0] h-[52.469px] min-h-px min-w-px rounded-[6px]"
                          data-name="Container"
                        />
                      </div>
                    </Container>
                    <div
                      className="bg-white h-[85.5px] relative rounded-[14px] shrink-0 w-full"
                      data-name="Container"
                    >
                      <div
                        aria-hidden="true"
                        className="absolute border border-[#f3f4f6] border-solid inset-0 pointer-events-none rounded-[14px]"
                      />
                      <div className="content-stretch flex flex-col items-start pb-px pt-[21px] px-[21px] relative size-full">
                        <div
                          className="content-stretch flex gap-[12px] h-[43.5px] items-center relative shrink-0 w-full"
                          data-name="Container"
                        >
                          <Wrapper2 additionalClassNames="bg-[#ecfdf5] rounded-[10px] size-[32px]">
                            <Wrapper additionalClassNames="relative shrink-0">
                              <g clipPath="url(#clip0_2087_353)" id="Layers">
                                <path
                                  d={svgPaths.p241f1490}
                                  id="Vector"
                                  stroke="var(--stroke-0, #059669)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.33333"
                                />
                                <path
                                  d={svgPaths.p6b27c00}
                                  id="Vector_2"
                                  stroke="var(--stroke-0, #059669)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.33333"
                                />
                                <path
                                  d={svgPaths.p312f7580}
                                  id="Vector_3"
                                  stroke="var(--stroke-0, #059669)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.33333"
                                />
                              </g>
                              <defs>
                                <clipPath id="clip0_2087_353">
                                  <rect fill="white" height="16" width="16" />
                                </clipPath>
                              </defs>
                            </Wrapper>
                          </Wrapper2>
                          <div
                            className="h-[43.5px] relative shrink-0 w-[217.688px]"
                            data-name="Container"
                          >
                            <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                              <div
                                className="absolute h-[19.5px] left-0 top-0 w-[217.688px]"
                                data-name="span"
                              >
                                <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[19.5px] left-0 not-italic text-[#0f1a15] text-[13px] top-0 whitespace-nowrap">
                                  Unified Intelligence Layer Connected
                                </p>
                              </div>
                              <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#8a9990] text-[12px] top-[22.5px] whitespace-nowrap">
                                12 tools synced · Last updated 2m ago
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className="absolute bg-[#022c22] h-[507.188px] left-0 top-[1142.25px] w-[1549px]"
            data-name="motion.div"
          >
            <div className="absolute h-[54px] left-[166.5px] top-[112px] w-[1216px]" data-name="h2">
              <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[54px] left-[607.78px] not-italic text-[36px] text-center text-white top-0 tracking-[-0.72px] whitespace-nowrap">
                Works in any industry
              </p>
            </div>
            <div
              className="absolute h-[51.188px] left-[534.5px] top-[182px] w-[480px]"
              data-name="p"
            >
              <p className="-translate-x-1/2 absolute font-['Inter:Regular',sans-serif] font-normal leading-[25.6px] left-[240.23px] not-italic text-[16px] text-[rgba(110,231,183,0.7)] text-center top-[-2px] w-[430px]">
                Same modules, same Unified Intelligence Layer — adapted terminology, entities, and
                KPIs for your sector.
              </p>
            </div>
            <div
              className="absolute h-[114px] left-[166.5px] top-[281.19px] w-[1216px]"
              data-name="div"
            >
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-0 rounded-[14px] top-0 w-[233.594px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[116.02px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">{`SaaS & IT`}</p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[245.59px] rounded-[14px] top-0 w-[233.594px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[116.06px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Gaming
                </p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[491.19px] rounded-[14px] top-0 w-[233.609px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[115.88px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Education
                </p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[736.8px] rounded-[14px] top-0 w-[233.594px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[116.19px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Healthcare
                </p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[982.39px] rounded-[14px] top-0 w-[233.609px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[115.86px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Finance
                </p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-0 rounded-[14px] top-[63px] w-[233.594px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[115.33px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Retail
                </p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[245.59px] rounded-[14px] top-[63px] w-[233.594px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[115.78px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Manufacturing
                </p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[491.19px] rounded-[14px] top-[63px] w-[233.609px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[116.47px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">{`Media & Entertainment`}</p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[736.8px] rounded-[14px] top-[63px] w-[233.594px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[116.28px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Logistics
                </p>
              </div>
              <div
                className="absolute bg-[rgba(6,78,59,0.3)] border border-[rgba(6,95,70,0.4)] border-solid h-[51px] left-[982.39px] rounded-[14px] top-[63px] w-[233.609px]"
                data-name="Container"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[116.27px] not-italic text-[#a7f3d0] text-[14px] text-center top-[14px] whitespace-nowrap">
                  Real Estate
                </p>
              </div>
            </div>
          </div>
          <div
            className="absolute h-[195.688px] left-[454.5px] top-[1761.44px] w-[640px]"
            data-name="Section"
          />
        </div>
        <div className="bg-[#fafbfa] h-[457px] relative shrink-0 w-full" data-name="footer">
          <div
            aria-hidden="true"
            className="absolute border-[#f3f4f6] border-solid border-t inset-0 pointer-events-none"
          />
          <div className="content-stretch flex flex-col items-start pt-px px-[134.5px] relative size-full">
            <div className="h-[456px] relative shrink-0 w-full" data-name="div">
              <div className="content-stretch flex flex-col gap-[48px] items-start pt-[80px] px-[32px] relative size-full">
                <div className="h-[195.5px] relative shrink-0 w-full" data-name="Container">
                  <div
                    className="absolute h-[195.5px] left-0 top-0 w-[204.797px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex gap-[8px] h-[28px] items-center left-0 top-0 w-[204.797px]"
                      data-name="Link"
                    >
                      <Wrapper2 additionalClassNames="bg-[#059669] rounded-[8px] size-[28px]">
                        <Wrapper additionalClassNames="relative shrink-0">
                          <g clipPath="url(#clip0_2087_312)" id="Layers">
                            <path
                              d={svgPaths.p241f1490}
                              id="Vector"
                              stroke="var(--stroke-0, white)"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.33333"
                            />
                            <path
                              d={svgPaths.p6b27c00}
                              id="Vector_2"
                              stroke="var(--stroke-0, white)"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.33333"
                            />
                            <path
                              d={svgPaths.p312f7580}
                              id="Vector_3"
                              stroke="var(--stroke-0, white)"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.33333"
                            />
                          </g>
                          <defs>
                            <clipPath id="clip0_2087_312">
                              <rect fill="white" height="16" width="16" />
                            </clipPath>
                          </defs>
                        </Wrapper>
                      </Wrapper2>
                      <div className="h-[24px] relative shrink-0 w-[103.344px]" data-name="span">
                        <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                          <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[24px] left-0 not-italic text-[#0f1a15] text-[16px] top-[-1px] tracking-[-0.32px] whitespace-nowrap">
                            IntegrateWise
                          </p>
                        </div>
                      </div>
                    </div>
                    <div
                      className="absolute h-[62.391px] left-0 top-[48px] w-[200px]"
                      data-name="p"
                    >
                      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[20.8px] left-0 not-italic text-[#5f7268] text-[13px] top-0 w-[179px]">
                        The universal cognitive operating system for modern teams.
                      </p>
                    </div>
                  </div>
                  <div
                    className="absolute content-stretch flex flex-col gap-[16px] h-[195.5px] items-start left-[252.8px] top-0 w-[204.797px]"
                    data-name="Container"
                  >
                    <Text text="Product" />
                    <div
                      className="content-stretch flex flex-col gap-[10px] h-[160px] items-start relative shrink-0 w-full"
                      data-name="ul"
                    >
                      <LiText text="Features" />
                      <LiText text="Integrations" />
                      <LiText text="AI Agents" />
                      <LiText text="Security" />
                      <LiText text="Changelog" />
                    </div>
                  </div>
                  <div
                    className="absolute content-stretch flex flex-col gap-[16px] h-[195.5px] items-start left-[505.59px] top-0 w-[204.797px]"
                    data-name="Container"
                  >
                    <Text text="Use Cases" />
                    <div
                      className="content-stretch flex flex-col gap-[10px] h-[160px] items-start relative shrink-0 w-full"
                      data-name="ul"
                    >
                      <LiText text="Revenue Operations" />
                      <LiText text="Customer Success" />
                      <LiText text="Sales" />
                      <LiText text="Marketing" />
                      <LiText text="Product" />
                    </div>
                  </div>
                  <div
                    className="absolute content-stretch flex flex-col gap-[16px] h-[195.5px] items-start left-[758.39px] top-0 w-[204.797px]"
                    data-name="Container"
                  >
                    <Text text="Resources" />
                    <div
                      className="content-stretch flex flex-col gap-[10px] h-[160px] items-start relative shrink-0 w-full"
                      data-name="ul"
                    >
                      <LiText text="Blog" />
                      <LiText text="Documentation" />
                      <LiText text="API Reference" />
                      <LiText text="Community" />
                      <LiText text="Status" />
                    </div>
                  </div>
                  <div
                    className="absolute content-stretch flex flex-col gap-[16px] h-[195.5px] items-start left-[1011.19px] top-0 w-[204.813px]"
                    data-name="Container"
                  >
                    <Text text="Company" />
                    <div
                      className="content-stretch flex flex-col gap-[10px] h-[160px] items-start relative shrink-0 w-full"
                      data-name="ul"
                    >
                      <LiText text="About" />
                      <LiText text="Careers" />
                      <LiText text="Press" />
                      <LiText text="Contact" />
                      <LiText text="Legal" />
                    </div>
                  </div>
                </div>
                <div
                  className="content-stretch flex h-[52.5px] items-center justify-between pt-px relative shrink-0 w-full"
                  data-name="Container"
                >
                  <div
                    aria-hidden="true"
                    className="absolute border-[#e5e7eb] border-solid border-t inset-0 pointer-events-none"
                  />
                  <Text1
                    text="© 2026 IntegrateWise. All rights reserved."
                    additionalClassNames="shrink-0 w-[258.734px]"
                  />
                  <div className="h-[19.5px] relative shrink-0 w-[181.625px]" data-name="Container">
                    <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[24px] items-center relative size-full">
                      <Text1 text="Privacy" additionalClassNames="shrink-0 w-[45.5px]" />
                      <Text1 text="Terms" additionalClassNames="shrink-0 w-[38.313px]" />
                      <Text1 text="Cookies" additionalClassNames="flex-[1_0_0] min-h-px min-w-px" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className="absolute bg-[rgba(255,255,255,0.9)] content-stretch flex flex-col h-[64px] items-start left-0 px-[166.5px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.05)] top-[273px] w-[1549px]"
        data-name="header"
      >
        <div
          className="content-stretch flex h-[64px] items-center justify-between relative shrink-0 w-full"
          data-name="div"
        >
          <div className="h-[32px] relative shrink-0 w-[158.266px]" data-name="Link">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[10px] items-center relative size-full">
              <Wrapper2 additionalClassNames="bg-[#059669] rounded-[10px] size-[32px]">
                <div className="relative shrink-0 size-[18px]" data-name="Layers">
                  <svg
                    className="absolute block size-full"
                    fill="none"
                    preserveAspectRatio="none"
                    viewBox="0 0 18 18"
                  >
                    <g clipPath="url(#clip0_2087_348)" id="Layers">
                      <path
                        d={svgPaths.p3ba229c0}
                        id="Vector"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      />
                      <path
                        d={svgPaths.p1ea61200}
                        id="Vector_2"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      />
                      <path
                        d={svgPaths.p3e4d7380}
                        id="Vector_3"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                      />
                    </g>
                    <defs>
                      <clipPath id="clip0_2087_348">
                        <rect fill="white" height="18" width="18" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
              </Wrapper2>
              <div className="flex-[1_0_0] h-[27px] min-h-px min-w-px relative" data-name="span">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[27px] left-0 not-italic text-[#0f1a15] text-[18px] top-px tracking-[-0.36px] whitespace-nowrap">
                    IntegrateWise
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="h-[37px] relative shrink-0 w-[381.156px]" data-name="nav">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[4px] items-center relative size-full">
              <LinkText text="Product" additionalClassNames="rounded-[10px] w-[84.516px]" />
              <div
                className="bg-[#ecfdf5] flex-[1_0_0] h-[37px] min-h-px min-w-px relative rounded-[10px]"
                data-name="Link"
              >
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[21px] left-[16px] not-italic text-[#047857] text-[14px] top-[8px] whitespace-nowrap">
                    Use Cases
                  </p>
                </div>
              </div>
              <LinkText text="Pricing" additionalClassNames="rounded-[10px] w-[78.734px]" />
              <LinkText text="Resources" additionalClassNames="rounded-[10px] w-[102.516px]" />
            </div>
          </div>
          <div className="h-[37px] relative shrink-0 w-[220.359px]" data-name="Container">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[12px] items-center relative size-full">
              <LinkText text="Log in" additionalClassNames="w-[72.734px]" />
              <div
                className="bg-[#059669] flex-[1_0_0] h-[37px] min-h-px min-w-px relative rounded-[10px]"
                data-name="Link"
              >
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[21px] left-[20px] not-italic text-[14px] text-white top-[8px] whitespace-nowrap">
                    Get started
                  </p>
                  <div
                    className="absolute left-[101.63px] size-[14px] top-[11.5px]"
                    data-name="ArrowRight"
                  >
                    <svg
                      className="absolute block size-full"
                      fill="none"
                      preserveAspectRatio="none"
                      viewBox="0 0 14 14"
                    >
                      <g id="ArrowRight">
                        <path
                          d="M2.91667 7H11.0833"
                          id="Vector"
                          stroke="var(--stroke-0, white)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.16667"
                        />
                        <path
                          d={svgPaths.pf23dd00}
                          id="Vector_2"
                          stroke="var(--stroke-0, white)"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.16667"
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
    </div>
  );
}
