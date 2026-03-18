import clsx from "clsx";
import svgPaths from "./svg-z7pr102u6k";
import imgImg from "figma:asset/a76fd4f119a6c6a979f0bd213fd10e1d85edd796.png";
import { imgVector, imgVector1, imgVector2 } from "./svg-id59l";

function ABackgroundImage({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="bg-[rgba(255,255,255,0.05)] relative rounded-[7px] shrink-0 size-[31.5px]">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-center relative size-full">
        {children}
      </div>
    </div>
  );
}

function SvgBackgroundImage({ children }: React.PropsWithChildren<{}>) {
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

function VectorBackgroundImage7({ children }: React.PropsWithChildren<{}>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector1}')` }}
      className="absolute inset-[32.21%_0.21%_32.96%_83.34%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-30.001px_-5.476px] mask-size-[36px_17px]"
    >
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 5.9215 5.9215"
      >
        {children}
      </svg>
    </div>
  );
}

function VectorBackgroundImage6({ children }: React.PropsWithChildren<{}>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector1}')` }}
      className="absolute inset-[32.31%_56.9%_2.13%_26.65%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-9.593px_-5.493px] mask-size-[36px_17px]"
    >
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 5.92374 11.1448"
      >
        {children}
      </svg>
    </div>
  );
}

function VectorBackgroundImage5({ children }: React.PropsWithChildren<{}>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector1}')` }}
      className="absolute inset-[1.36%_6.46%_2.65%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-0.231px] mask-size-[36px_17px]"
    >
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 33.6735 16.3189"
      >
        {children}
      </svg>
    </div>
  );
}

function VectorBackgroundImage4({ children }: React.PropsWithChildren<{}>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector1}')` }}
      className="absolute inset-[1.23%_28.55%_33.16%_54.97%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-19.79px_-0.209px] mask-size-[36px_17px]"
    >
      <svg
        className="absolute block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 5.93038 11.1535"
      >
        {children}
      </svg>
    </div>
  );
}
type ComponentVectorBackgroundImageProps = {
  additionalClassNames?: string;
};

function ComponentVectorBackgroundImage({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<ComponentVectorBackgroundImageProps>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector}')` }}
      className={clsx(
        "absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[21px_21px]",
        additionalClassNames
      )}
    >
      <div className="absolute inset-[-14.81%]">{children}</div>
    </div>
  );
}
type SlackVectorBackgroundImage2Props = {
  additionalClassNames?: string;
};

function SlackVectorBackgroundImage2({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<SlackVectorBackgroundImage2Props>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector}')` }}
      className={clsx(
        "absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[21px_21px]",
        additionalClassNames
      )}
    >
      <div className="absolute inset-[-33.33%]">{children}</div>
    </div>
  );
}
type VectorBackgroundImage3Props = {
  additionalClassNames?: string;
};

function VectorBackgroundImage3({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<VectorBackgroundImage3Props>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector}')` }}
      className={clsx(
        "absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[21px_21px]",
        additionalClassNames
      )}
    >
      <div className="absolute inset-[-5%]">{children}</div>
    </div>
  );
}

function LayersBackgroundImage({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="absolute inset-[-20.01%_-5%]">
      <svg
        className="block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 19.25 6.1233"
      >
        {children}
      </svg>
    </div>
  );
}
type BackgroundImage3Props = {
  additionalClassNames?: string;
};

function BackgroundImage3({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<BackgroundImage3Props>) {
  return (
    <div className={additionalClassNames}>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] not-italic relative shrink-0 text-[13px] text-[rgba(255,255,255,0.4)] text-center tracking-[-0.0762px] whitespace-nowrap">
        {children}
      </p>
    </div>
  );
}
type BackgroundImage2Props = {
  additionalClassNames?: string;
};

function BackgroundImage2({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<BackgroundImage2Props>) {
  return (
    <BackgroundImage3
      additionalClassNames={clsx(
        "absolute content-stretch flex h-[19.5px] items-center left-0 top-0",
        additionalClassNames
      )}
    >
      {children}
    </BackgroundImage3>
  );
}

function SocialIconBackgroundImage({ children }: React.PropsWithChildren<{}>) {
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

function VectorBackgroundImage2({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="absolute bottom-[20.83%] left-1/2 right-[20.83%] top-[20.83%]">
      <div className="absolute inset-[-7.14%_-14.29%]">
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 6.56253 11.6667"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}

function VectorBackgroundImage1({ children }: React.PropsWithChildren<{}>) {
  return (
    <div className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2">
      <div className="absolute inset-[-0.73px_-7.14%]">
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 11.6667 1.45833"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}
type SlackVectorBackgroundImage1Props = {
  additionalClassNames?: string;
};

function SlackVectorBackgroundImage1({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<SlackVectorBackgroundImage1Props>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector}')` }}
      className={clsx(
        "absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[21px_21px]",
        additionalClassNames
      )}
    >
      <div className="absolute inset-[-33.33%_-12.5%]">
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 8.75 4.375"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}
type SlackVectorBackgroundImageProps = {
  additionalClassNames?: string;
};

function SlackVectorBackgroundImage({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<SlackVectorBackgroundImageProps>) {
  return (
    <div
      style={{ maskImage: `url('${imgVector}')` }}
      className={clsx(
        "absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[21px_21px]",
        additionalClassNames
      )}
    >
      <div className="absolute inset-[-12.5%_-33.33%]">
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 4.375 8.75"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}
type VectorBackgroundImageProps = {
  additionalClassNames?: string;
};

function VectorBackgroundImage({
  children,
  additionalClassNames = "",
}: React.PropsWithChildren<VectorBackgroundImageProps>) {
  return (
    <div className={clsx("absolute", additionalClassNames)}>
      <div className="absolute inset-[-33.33%_-1.17px]">
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 2.33333 5.83333"
        >
          {children}
        </svg>
      </div>
    </div>
  );
}
type ButtonBackgroundImageAndText1Props = {
  text: string;
  additionalClassNames?: string;
};

function ButtonBackgroundImageAndText1({
  text,
  additionalClassNames = "",
}: ButtonBackgroundImageAndText1Props) {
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
type ChevronDownBackgroundImage1Props = {
  additionalClassNames?: string;
};

function ChevronDownBackgroundImage1({
  additionalClassNames = "",
}: ChevronDownBackgroundImage1Props) {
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
type ButtonBackgroundImageAndTextProps = {
  text: string;
  additionalClassNames?: string;
};

function ButtonBackgroundImageAndText({
  text,
  additionalClassNames = "",
}: ButtonBackgroundImageAndTextProps) {
  return (
    <BackgroundImage3
      additionalClassNames={clsx(
        "absolute content-stretch flex items-center left-0 top-0",
        additionalClassNames
      )}
    >
      {text}
    </BackgroundImage3>
  );
}

function ChevronDownBackgroundImage() {
  return (
    <div className="absolute bottom-[37.5%] contents left-1/4 right-1/4 top-[37.5%]">
      <div className="absolute bottom-[37.5%] left-1/4 right-1/4 top-[37.5%]" data-name="Vector">
        <div className="absolute inset-[-16.67%_-8.33%]">
          <svg
            className="block size-full"
            fill="none"
            preserveAspectRatio="none"
            viewBox="0 0 6.125 3.5"
          >
            <path
              d={svgPaths.p181d5800}
              id="Vector"
              stroke="var(--stroke-0, #1E2A4A)"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="0.875"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
type BackgroundImage1Props = {
  text: string;
  text1: string;
  additionalClassNames?: string;
};

function BackgroundImage1({ text, text1, additionalClassNames = "" }: BackgroundImage1Props) {
  return (
    <p
      className={clsx(
        "absolute font-['Inter:Black',sans-serif] font-black leading-[0] left-0 not-italic text-[#1e2a4a] text-[17.5px] tracking-[-1.3108px] uppercase whitespace-nowrap",
        additionalClassNames
      )}
    >
      <span className="leading-[24.5px]">{text}</span>
      <span className="leading-[24.5px] text-[#f54476]">{text1}</span>
    </p>
  );
}
type PBackgroundImageAndText19Props = {
  text: string;
};

function PBackgroundImageAndText19({ text }: PBackgroundImageAndText19Props) {
  return (
    <div className="h-[13.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[13.5px] left-0 not-italic text-[9px] text-[rgba(255,255,255,0.3)] top-0 tracking-[0.617px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText18Props = {
  text: string;
};

function PBackgroundImageAndText18({ text }: PBackgroundImageAndText18Props) {
  return (
    <div className="h-[17.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[17.5px] left-0 not-italic text-[12.25px] text-white top-0 tracking-[-0.3242px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText17Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText17({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText17Props) {
  return (
    <div className={clsx("absolute h-[15px] left-0 top-[1.25px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[10px] text-[rgba(255,255,255,0.4)] top-0 tracking-[1.1172px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type BackgroundImageAndText3Props = {
  text: string;
  additionalClassNames?: string;
};

function BackgroundImageAndText3({
  text,
  additionalClassNames = "",
}: BackgroundImageAndText3Props) {
  return (
    <div className={clsx("absolute h-[16.5px] top-0", additionalClassNames)}>
      <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[33.5px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type BackgroundImageAndText2Props = {
  text: string;
  additionalClassNames?: string;
};

function BackgroundImageAndText2({
  text,
  additionalClassNames = "",
}: BackgroundImageAndText2Props) {
  return (
    <div className={clsx("absolute h-[16.5px] top-0", additionalClassNames)}>
      <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[22px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText16Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText16({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText16Props) {
  return (
    <div className={clsx("absolute h-[16.5px] top-0", additionalClassNames)}>
      <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-0 not-italic text-[11px] text-[rgba(255,255,255,0.2)] top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText15Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText15({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText15Props) {
  return (
    <div className={clsx("absolute h-[19.5px] left-0 top-0", additionalClassNames)}>
      <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[25px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText14Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText14({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText14Props) {
  return (
    <div className={clsx("absolute h-[19.5px] left-0 top-0", additionalClassNames)}>
      <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[34px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type BackgroundImageAndText1Props = {
  text: string;
  additionalClassNames?: string;
};

function BackgroundImageAndText1({
  text,
  additionalClassNames = "",
}: BackgroundImageAndText1Props) {
  return (
    <div className={clsx("absolute h-[16.5px] left-0 top-0", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-0 not-italic text-[11px] text-[rgba(255,255,255,0.6)] top-0 tracking-[2.2645px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type BackgroundImageAndTextProps = {
  text: string;
};

function BackgroundImageAndText({ text }: BackgroundImageAndTextProps) {
  return (
    <div className="h-[16.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-0 not-italic text-[11px] text-[rgba(255,255,255,0.6)] top-0 tracking-[2.2645px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText13Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText13({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText13Props) {
  return (
    <div className={clsx("absolute h-[79.625px] left-0 top-[42px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[19.906px] left-0 not-italic text-[12.25px] text-[rgba(255,255,255,0.4)] top-0 tracking-[-0.0179px] w-[249px]">
        {text}
      </p>
    </div>
  );
}
type BackgroundImageProps = {
  text: string;
  text1: string;
  additionalClassNames?: string;
};

function BackgroundImage({ text, text1, additionalClassNames = "" }: BackgroundImageProps) {
  return (
    <p
      className={clsx(
        "absolute font-['Inter:Bold',sans-serif] font-bold leading-[0] left-0 not-italic text-[17.5px] text-white tracking-[-0.8733px] whitespace-nowrap",
        additionalClassNames
      )}
    >
      <span className="leading-[24.5px]">{text}</span>
      <span className="leading-[24.5px] text-[rgba(255,255,255,0.8)]">{text1}</span>
    </p>
  );
}
type PBackgroundImageAndText12Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText12({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText12Props) {
  return (
    <div className={clsx("absolute h-[24.5px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-0 not-italic text-[#0f172b] text-[17.5px] top-[-1px] tracking-[-1.3108px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText11Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText11({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText11Props) {
  return (
    <div
      className={clsx(
        "absolute content-stretch flex h-[14px] items-start left-0 top-[28px]",
        additionalClassNames
      )}
    >
      <p className="font-['Inter:Black',sans-serif] font-black leading-[14px] not-italic relative shrink-0 text-[10.5px] text-[rgba(255,255,255,0.4)] tracking-[1.1423px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText10Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText10({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText10Props) {
  return (
    <div className={clsx("absolute h-[24.5px] left-0 top-[-1px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-0 not-italic text-[17.5px] text-white top-[-1px] tracking-[-0.8733px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText9Props = {
  text: string;
};

function PBackgroundImageAndText9({ text }: PBackgroundImageAndText9Props) {
  return (
    <div className="h-[17.5px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[17.5px] left-0 not-italic text-[#f54476] text-[12.25px] top-0 tracking-[-0.0179px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText8Props = {
  text: string;
};

function PBackgroundImageAndText8({ text }: PBackgroundImageAndText8Props) {
  return (
    <div className="h-[21px] relative shrink-0 w-full">
      <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[21px] left-0 not-italic text-[14px] text-[rgba(255,255,255,0.8)] top-0 tracking-[-0.1504px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText7Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText7({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText7Props) {
  return (
    <div
      className={clsx(
        "absolute content-stretch flex h-[19.688px] items-start left-0 top-0",
        additionalClassNames
      )}
    >
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[19.688px] not-italic relative shrink-0 text-[15.75px] text-[rgba(255,255,255,0.8)] tracking-[-0.2922px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}

function CheckCircleBackgroundImage() {
  return (
    <div className="absolute contents inset-[8.33%]">
      <div className="absolute inset-[8.33%]" data-name="Vector">
        <div className="absolute inset-[-5%]">
          <svg
            className="block size-full"
            fill="none"
            preserveAspectRatio="none"
            viewBox="0 0 16.0417 16.0417"
          >
            <path
              d={svgPaths.p23659d00}
              id="Vector"
              stroke="var(--stroke-0, #F54476)"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.45833"
            />
          </svg>
        </div>
      </div>
      <div className="absolute inset-[41.67%_37.5%]" data-name="Vector_2">
        <div className="absolute inset-[-25%_-16.67%]">
          <svg
            className="block size-full"
            fill="none"
            preserveAspectRatio="none"
            viewBox="0 0 5.83333 4.37496"
          >
            <path
              d={svgPaths.p1b37ab98}
              id="Vector_2"
              stroke="var(--stroke-0, #F54476)"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.45833"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
type PBackgroundImageAndText6Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText6({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText6Props) {
  return (
    <div className={clsx("absolute h-[28px] left-[22.75px] top-[3.5px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[28px] left-0 not-italic text-[21px] text-white top-[-1px] tracking-[1.7411px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText5Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText5({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText5Props) {
  return (
    <div className={clsx("absolute h-[17.5px] left-[14px] top-[10.5px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Bold_Italic',sans-serif] font-bold italic leading-[17.5px] left-0 text-[#1e2a4a] text-[12.25px] top-0 tracking-[-0.0179px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText4Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText4({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText4Props) {
  return (
    <div className={clsx("absolute h-[24.5px] left-0 top-[20px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-0 not-italic text-[#1e2a4a] text-[17.5px] top-[-1px] tracking-[-0.8733px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText3Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText3({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText3Props) {
  return (
    <div className={clsx("absolute h-[15px] left-0 top-[4px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#f54476] text-[10px] top-0 tracking-[3.1172px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText2Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText2({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText2Props) {
  return (
    <div className={clsx("absolute h-[24.5px] left-0 top-[14px]", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-0 not-italic text-[#0f172b] text-[17.5px] top-[-1px] tracking-[-0.4358px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndText1Props = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText1({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndText1Props) {
  return (
    <div className={clsx("absolute h-[15px] left-0 top-0", additionalClassNames)}>
      <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#90a1b9] text-[10px] top-0 tracking-[1.1172px] uppercase whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}
type PBackgroundImageAndTextProps = {
  text: string;
  additionalClassNames?: string;
};

function PBackgroundImageAndText({
  text,
  additionalClassNames = "",
}: PBackgroundImageAndTextProps) {
  return (
    <div className={clsx("absolute h-[28px] left-0 top-0", additionalClassNames)}>
      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[28px] left-[41px] not-italic text-[#0f172b] text-[21px] text-center top-[-1px] tracking-[-1.4089px] whitespace-nowrap">
        {text}
      </p>
    </div>
  );
}

export default function WorkspaceLive() {
  return (
    <div className="bg-white relative size-full" data-name="Workspace Live">
      <div
        className="absolute bg-[#f5f6fa] content-stretch flex flex-col h-[876px] items-start left-0 top-0 w-[1025px]"
        data-name="Body"
      >
        <div
          className="bg-white content-stretch flex flex-col h-[11037px] items-start relative shrink-0 w-full"
          data-name="motion.main"
        >
          <div
            className="bg-white h-[10456.75px] overflow-clip relative shrink-0 w-full"
            data-name="div"
          >
            <div
              className="absolute bg-white h-[10456.75px] left-[-63.5px] top-0 w-[1152px]"
              data-name="Container"
            >
              <div
                className="absolute bg-white h-[1486.813px] left-0 overflow-clip top-0 w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[1486.813px] left-0 opacity-20 top-0 w-[1558px]"
                  data-name="Container"
                >
                  <div
                    className="absolute blur-[120px] left-[155.8px] rounded-[33554400px] size-[400px] top-[148.66px]"
                    data-name="Container"
                  />
                  <div
                    className="absolute bg-[#f54476] blur-[120px] left-[974.3px] rounded-[33554400px] size-[350px] top-[988.16px]"
                    data-name="Container"
                  />
                </div>
                <div
                  className="absolute h-[1304.813px] left-[219px] top-[112px] w-[1120px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[539.469px] left-[168px] top-0 w-[784px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col h-[21px] items-start left-[269.27px] pl-[16.469px] pr-[15.891px] pt-[3.5px] rounded-[33554400px] top-[1.5px] w-[245.422px]"
                      data-name="Container"
                    >
                      <div
                        className="content-stretch flex h-[14px] items-start relative shrink-0 w-full"
                        data-name="p"
                      >
                        <p className="font-['Inter:Bold',sans-serif] font-bold leading-[14px] not-italic relative shrink-0 text-[#0f172b] text-[10.5px] text-center tracking-[1.1423px] uppercase whitespace-nowrap">
                          THE STORY OF EFFORTLESS WORK
                        </p>
                      </div>
                    </div>
                    <div
                      className="absolute h-[277.172px] left-0 top-[50.5px] w-[784px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[92.406px] left-[76.31px] top-px w-[631.969px]"
                        data-name="p"
                      >
                        <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[92.4px] left-[316.5px] not-italic text-[#0f172b] text-[84px] text-center top-0 tracking-[-2.1px] whitespace-nowrap">{`Work Isn't Hard.`}</p>
                      </div>
                      <div
                        className="absolute h-[184.813px] left-[49.19px] top-[93.38px] w-[686px]"
                        data-name="p"
                      >
                        <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[92.4px] left-[343.19px] not-italic text-[#f54476] text-[84px] text-center top-0 tracking-[-2.1px] w-[489px]">
                          Fragmented Work Is.
                        </p>
                      </div>
                    </div>
                    <div
                      className="absolute h-[85.313px] left-[102.83px] top-[354.66px] w-[579px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[289.75px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[577px]">
                        You bounce between CRM, billing, support, Slack, email, docs, dashboards,
                        and AI tools — not to do work, but to rebuild context for one decision.
                        IntegrateWise stops the plumbing.
                      </p>
                    </div>
                    <div
                      className="absolute h-[63.5px] left-0 top-[475.97px] w-[784px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute bg-[#f54476] h-[59.5px] left-[124.09px] rounded-[33554400px] shadow-[0px_25px_50px_0px_rgba(245,68,118,0.3)] top-[2px] w-[271.344px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[24.5px] left-[39.31px] top-[17.5px] w-[161.375px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[81px] not-italic text-[15.75px] text-center text-white top-[-1px] tracking-[-0.2922px] whitespace-nowrap">{`STOP THE PLUMBING `}</p>
                        </div>
                        <div
                          className="absolute content-stretch flex flex-col items-start left-[215.36px] size-[21px] top-[19.25px]"
                          data-name="Container"
                        >
                          <div
                            className="h-[21px] overflow-clip relative shrink-0 w-full"
                            data-name="svg"
                          >
                            <div
                              className="absolute contents inset-[20.83%]"
                              data-name="ArrowRight"
                            >
                              <div
                                className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2"
                                data-name="Vector"
                              >
                                <div className="absolute inset-[-0.88px_-7.14%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 14 1.75"
                                  >
                                    <path
                                      d="M0.875 0.875H13.125"
                                      id="Vector"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.75"
                                    />
                                  </svg>
                                </div>
                              </div>
                              <div
                                className="absolute bottom-[20.83%] left-1/2 right-[20.83%] top-[20.83%]"
                                data-name="Vector_2"
                              >
                                <div className="absolute inset-[-7.14%_-14.29%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 7.875 14"
                                  >
                                    <path
                                      d={svgPaths.p8f1ee00}
                                      id="Vector_2"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.75"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute bg-white h-[63.5px] left-[409.44px] rounded-[33554400px] top-0 w-[250.469px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute border-2 border-[#e2e8f0] border-solid h-[63.5px] left-0 rounded-[33554400px] top-0 w-[250.469px]"
                          data-name="Container"
                        />
                        <div
                          className="absolute h-[63.5px] left-0 top-0 w-[250.469px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute content-stretch flex flex-col items-start left-[37px] size-[17.5px] top-[23px]"
                            data-name="Container"
                          >
                            <div
                              className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                              data-name="svg"
                            >
                              <div
                                className="absolute bottom-[12.5%] contents left-1/4 right-[16.67%] top-[12.5%]"
                                data-name="Play"
                              >
                                <div
                                  className="absolute bottom-[12.5%] left-1/4 right-[16.67%] top-[12.5%]"
                                  data-name="Vector"
                                >
                                  <div className="absolute inset-[-5.56%_-7.14%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 11.6666 14.5833"
                                    >
                                      <path
                                        d={svgPaths.p1fdb6080}
                                        fill="var(--fill-0, #0F172B)"
                                        id="Vector"
                                        stroke="var(--stroke-0, #0F172B)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.45833"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[24.5px] left-[68.62px] top-[19.5px] w-[141.766px]"
                            data-name="p"
                          >
                            <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-[71.5px] not-italic text-[#0f172b] text-[15.75px] text-center top-[-1px] tracking-[-0.2922px] whitespace-nowrap">
                              SEE THE PROBLEM
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[84px] left-[28px] top-[1220.83px] w-[1064px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex h-[14px] items-start left-[396.77px] top-0 w-[269.453px]"
                      data-name="p"
                    >
                      <p className="font-['Inter:Black',sans-serif] font-black leading-[14px] not-italic relative shrink-0 text-[#90a1b9] text-[10.5px] text-center tracking-[2.1923px] uppercase whitespace-nowrap">
                        CONNECTS TO YOUR EXISTING TOOLS
                      </p>
                    </div>
                    <div
                      className="absolute h-[28px] left-0 opacity-30 top-[56px] w-[1064px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[28px] left-[152.52px] top-0 w-[99.719px]"
                        data-name="Container"
                      >
                        <div className="absolute h-[28px] left-0 top-0 w-[98.797px]" data-name="p">
                          <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[28px] left-[49.5px] not-italic text-[#0f172b] text-[21px] text-center top-[-1px] tracking-[-1.4089px] whitespace-nowrap">
                            Salesforce
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[28px] left-[322.25px] top-0 w-[83.813px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText
                          text="HubSpot"
                          additionalClassNames="w-[82.281px]"
                        />
                      </div>
                      <div
                        className="absolute h-[28px] left-[476.05px] top-0 w-[81.625px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText
                          text="Zendesk"
                          additionalClassNames="w-[82.469px]"
                        />
                      </div>
                      <div
                        className="absolute h-[28px] left-[627.69px] top-0 w-[56.797px]"
                        data-name="Container"
                      >
                        <div className="absolute h-[28px] left-0 top-0 w-[55.719px]" data-name="p">
                          <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[28px] left-[28px] not-italic text-[#0f172b] text-[21px] text-center top-[-1px] tracking-[-1.4089px] whitespace-nowrap">
                            Stripe
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[28px] left-[754.47px] top-0 w-[51.641px]"
                        data-name="Container"
                      >
                        <div className="absolute h-[28px] left-0 top-0 w-[51.047px]" data-name="p">
                          <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[28px] left-[26.5px] not-italic text-[#0f172b] text-[21px] text-center top-[-1px] tracking-[-1.4089px] whitespace-nowrap">
                            Slack
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[28px] left-[876.13px] top-0 w-[35.344px]"
                        data-name="Container"
                      >
                        <div className="absolute h-[28px] left-0 top-0 w-[33.891px]" data-name="p">
                          <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[28px] left-[17px] not-italic text-[#0f172b] text-[21px] text-center top-[-1px] tracking-[-1.4089px] whitespace-nowrap">
                            Jira
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute bg-[rgba(255,255,255,0.5)] border border-[rgba(255,255,255,0.5)] border-solid h-[513.344px] left-[112px] overflow-clip rounded-[32px] top-[595.47px] w-[896px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col h-[483.344px] items-start left-[14px] rounded-[24px] top-[14px] w-[866px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[483.344px] relative rounded-[24px] shrink-0 w-full"
                        data-name="img"
                      >
                        <img
                          alt=""
                          className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[24px] size-full"
                          src={imgImg}
                        />
                      </div>
                    </div>
                    <div
                      className="absolute bg-white h-[72px] left-[-28px] rounded-[14px] top-[76.69px] w-[212.469px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute bg-[rgba(255,255,255,0)] border border-[#f1f5f9] border-solid h-[72px] left-0 rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)] top-0 w-[212.469px]"
                        data-name="Container"
                      />
                      <div
                        className="absolute h-[42px] left-[15px] top-[15px] w-[182.469px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute left-0 rounded-[11px] size-[42px] top-0"
                          data-name="Container"
                        >
                          <div
                            className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[21px] top-[10.5px]"
                            data-name="Container"
                          >
                            <div
                              className="h-[21px] overflow-clip relative shrink-0 w-full"
                              data-name="svg"
                            >
                              <div
                                className="absolute contents inset-0"
                                data-name="Clip path group"
                              >
                                <div
                                  className="absolute contents inset-[8.33%_8.26%_8.34%_8.33%]"
                                  data-name="Layers"
                                >
                                  <div
                                    className="absolute bottom-1/2 left-[8.35%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-1.753px_-1.75px] mask-size-[21px_21px] right-[8.26%] top-[8.33%]"
                                    data-name="Vector"
                                    style={{ maskImage: `url('${imgVector}')` }}
                                  >
                                    <div className="absolute inset-[-10%_-5%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 19.2615 10.5006"
                                      >
                                        <path
                                          d={svgPaths.p1f28c480}
                                          id="Vector"
                                          stroke="var(--stroke-0, #0F172B)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="1.75"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div
                                    className="absolute bottom-[29.17%] left-[8.33%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-1.75px_-10.5px] mask-size-[21px_21px] right-[8.33%] top-1/2"
                                    data-name="Vector_2"
                                    style={{ maskImage: `url('${imgVector}')` }}
                                  >
                                    <LayersBackgroundImage>
                                      <path
                                        d={svgPaths.p21bfb000}
                                        id="Vector_2"
                                        stroke="var(--stroke-0, #0F172B)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.75"
                                      />
                                    </LayersBackgroundImage>
                                  </div>
                                  <div
                                    className="absolute inset-[70.83%_8.33%_8.34%_8.33%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-1.75px_-14.875px] mask-size-[21px_21px]"
                                    data-name="Vector_3"
                                    style={{ maskImage: `url('${imgVector}')` }}
                                  >
                                    <LayersBackgroundImage>
                                      <path
                                        d={svgPaths.p21bfb000}
                                        id="Vector_3"
                                        stroke="var(--stroke-0, #0F172B)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.75"
                                      />
                                    </LayersBackgroundImage>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute h-[39.5px] left-[52.5px] top-[1.25px] w-[129.969px]"
                          data-name="Container"
                        >
                          <PBackgroundImageAndText1
                            text="Fragments Unified"
                            additionalClassNames="w-[124.797px]"
                          />
                          <PBackgroundImageAndText2
                            text="12 tools"
                            additionalClassNames="w-[64.484px]"
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      className="absolute bg-white h-[72px] left-[768.44px] rounded-[14px] top-[337.08px] w-[153.547px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute bg-[rgba(255,255,255,0)] border border-[#f1f5f9] border-solid h-[72px] left-0 rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)] top-0 w-[153.547px]"
                        data-name="Container"
                      />
                      <div
                        className="absolute h-[42px] left-[15px] top-[15px] w-[123.547px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[rgba(245,68,118,0.1)] left-0 rounded-[11px] size-[42px] top-0"
                          data-name="Container"
                        >
                          <div
                            className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[21px] top-[10.5px]"
                            data-name="Container"
                          >
                            <div
                              className="h-[21px] overflow-clip relative shrink-0 w-full"
                              data-name="svg"
                            >
                              <div
                                className="absolute contents inset-0"
                                data-name="Clip path group"
                              >
                                <div
                                  className="absolute contents inset-[8.33%_8.32%_8.33%_8.34%]"
                                  data-name="Sparkles"
                                >
                                  <VectorBackgroundImage3 additionalClassNames="inset-[8.33%_8.32%_8.33%_8.34%] mask-position-[-1.751px_-1.75px]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 19.2505 19.2504"
                                    >
                                      <path
                                        d={svgPaths.p2c4e0080}
                                        id="Vector"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.75"
                                      />
                                    </svg>
                                  </VectorBackgroundImage3>
                                  <div
                                    className="absolute inset-[12.5%_16.67%_70.83%_83.33%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-17.5px_-2.625px] mask-size-[21px_21px]"
                                    data-name="Vector_2"
                                    style={{ maskImage: `url('${imgVector}')` }}
                                  >
                                    <div className="absolute inset-[-25%_-0.88px]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 1.75 5.25"
                                      >
                                        <path
                                          d="M0.875 0.875V4.375"
                                          id="Vector_2"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="1.75"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div
                                    className="absolute bottom-[79.17%] left-3/4 mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-15.75px_-4.375px] mask-size-[21px_21px] right-[8.33%] top-[20.83%]"
                                    data-name="Vector_3"
                                    style={{ maskImage: `url('${imgVector}')` }}
                                  >
                                    <div className="absolute inset-[-0.88px_-25%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 5.25 1.75"
                                      >
                                        <path
                                          d="M4.375 0.875H0.875"
                                          id="Vector_3"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="1.75"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div
                                    className="absolute inset-[70.83%_83.33%_20.83%_16.67%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-3.5px_-14.875px] mask-size-[21px_21px]"
                                    data-name="Vector_4"
                                    style={{ maskImage: `url('${imgVector}')` }}
                                  >
                                    <div className="absolute inset-[-50%_-0.88px]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 1.75 3.5"
                                      >
                                        <path
                                          d="M0.875 0.875V2.625"
                                          id="Vector_4"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="1.75"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div
                                    className="absolute bottom-1/4 left-[12.5%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-2.625px_-15.75px] mask-size-[21px_21px] right-[79.17%] top-3/4"
                                    data-name="Vector_5"
                                    style={{ maskImage: `url('${imgVector}')` }}
                                  >
                                    <div className="absolute inset-[-0.88px_-50%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 3.5 1.75"
                                      >
                                        <path
                                          d="M2.625 0.875H0.875"
                                          id="Vector_5"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="1.75"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute h-[39.5px] left-[52.5px] top-[1.25px] w-[71.047px]"
                          data-name="Container"
                        >
                          <PBackgroundImageAndText1
                            text="AI Memory"
                            additionalClassNames="w-[69.703px]"
                          />
                          <PBackgroundImageAndText2
                            text="Active"
                            additionalClassNames="w-[54.375px]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute bg-white h-[1283.313px] left-0 top-[1486.81px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[205.688px] left-[247px] top-[112px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[92.375px] left-0 top-0 w-[1064px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[46.203px] left-[341.91px] top-px w-[381.109px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[191px] not-italic text-[#1e2a4a] text-[42px] text-center top-0 tracking-[-0.6809px] whitespace-nowrap">
                        The Four Problems
                      </p>
                    </div>
                    <div
                      className="absolute h-[46.203px] left-[322.07px] top-[47.19px] w-[418.891px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[209px] not-italic text-[#f54476] text-[42px] text-center top-0 tracking-[-0.6809px] whitespace-nowrap">
                        Draining Every Team
                      </p>
                    </div>
                  </div>
                  <div
                    className="absolute h-[85.313px] left-[271.66px] top-[119.38px] w-[521px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[260.67px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[519px]">{`Modern teams aren't struggling because they lack talent. They're struggling because their work lives in fragments — and every day becomes plumbing.`}</p>
                  </div>
                </div>
                <div
                  className="absolute h-[607.75px] left-[247px] top-[401.69px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute bg-white h-[577.766px] left-0 rounded-[32px] top-0 w-[518px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[577.766px] left-0 overflow-clip rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[49px] left-[36px] top-[36px] w-[446px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[rgba(245,68,118,0.05)] left-0 rounded-[14px] size-[49px] top-0"
                          data-name="Container"
                        >
                          <div
                            className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[28px] top-[10.5px]"
                            data-name="Container"
                          >
                            <div
                              className="h-[28px] overflow-clip relative shrink-0 w-full"
                              data-name="svg"
                            >
                              <div
                                className="absolute contents inset-[8.33%]"
                                data-name="MessageSquareOff"
                              >
                                <div
                                  className="absolute inset-[12.5%_12.5%_37.5%_37.5%]"
                                  data-name="Vector"
                                >
                                  <div className="absolute inset-[-8.33%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 16.3333 16.3333"
                                    >
                                      <path
                                        d={svgPaths.p12d10400}
                                        id="Vector"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.33333"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div className="absolute inset-[8.33%]" data-name="Vector_2">
                                  <div className="absolute inset-[-5%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 25.6667 25.6667"
                                    >
                                      <path
                                        d="M1.16666 1.16666L24.5 24.5"
                                        id="Vector_2"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.33333"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[15%_29.17%_12.5%_12.5%]"
                                  data-name="Vector_3"
                                >
                                  <div className="absolute inset-[-5.75%_-7.14%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 18.6666 22.6334"
                                    >
                                      <path
                                        d={svgPaths.pf102400}
                                        id="Vector_3"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.33333"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute h-[45.5px] left-[70px] top-0 w-[159.188px]"
                          data-name="Container"
                        >
                          <PBackgroundImageAndText3 text="01" additionalClassNames="w-[18.594px]" />
                          <PBackgroundImageAndText4
                            text="AI Chats Disappear"
                            additionalClassNames="w-[152.5px]"
                          />
                        </div>
                      </div>
                      <div
                        className="absolute h-[91px] left-[36px] top-[106px] w-[440px]"
                        data-name="p"
                      >
                        <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[418px]">
                          You have an incredible brainstorming session with ChatGPT, Claude, or
                          Gemini. You shape an idea, refine strategy, get clarity. Then the tab
                          closes — and the intelligence is gone. Three weeks later, you start over.
                        </p>
                      </div>
                      <div
                        className="absolute bg-[rgba(30,42,74,0.05)] h-[38.5px] left-[36px] rounded-[11px] top-[218px] w-[446px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText5
                          text="AI becomes a treadmill — not a memory."
                          additionalClassNames="w-[239.031px]"
                        />
                      </div>
                    </div>
                    <div
                      className="absolute border border-[#f1f5f9] border-solid h-[577.766px] left-0 rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    />
                  </div>
                  <div
                    className="absolute bg-white h-[577.766px] left-[546px] rounded-[32px] top-0 w-[518px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[577.766px] left-0 overflow-clip rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[49px] left-[36px] top-[36px] w-[446px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[rgba(245,68,118,0.05)] left-0 rounded-[14px] size-[49px] top-0"
                          data-name="Container"
                        >
                          <div
                            className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[28px] top-[10.5px]"
                            data-name="Container"
                          >
                            <div
                              className="h-[28px] overflow-clip relative shrink-0 w-full"
                              data-name="svg"
                            >
                              <div
                                className="absolute contents inset-[8.33%_8.33%_8.29%_12.5%]"
                                data-name="DatabaseZap"
                              >
                                <div
                                  className="absolute inset-[8.33%_12.5%_66.67%_12.5%]"
                                  data-name="Vector"
                                >
                                  <div className="absolute inset-[-16.67%_-5.56%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 23.3333 9.33333"
                                    >
                                      <path
                                        d={svgPaths.pabccd00}
                                        id="Vector"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.33333"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[20.83%_37.5%_8.29%_12.5%]"
                                  data-name="Vector_2"
                                >
                                  <div className="absolute inset-[-5.88%_-8.33%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 16.3335 22.1801"
                                    >
                                      <path
                                        d={svgPaths.p163b6240}
                                        id="Vector_2"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.33333"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <VectorBackgroundImage additionalClassNames="inset-[20.83%_12.5%_66.67%_87.5%]">
                                  <path
                                    d="M1.16666 1.16666V4.66666"
                                    id="Vector_3"
                                    stroke="var(--stroke-0, #F54476)"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2.33333"
                                  />
                                </VectorBackgroundImage>
                                <div
                                  className="absolute bottom-[8.33%] left-3/4 right-[8.33%] top-1/2"
                                  data-name="Vector_4"
                                >
                                  <div className="absolute inset-[-10%_-25%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 7.00003 14.0004"
                                    >
                                      <path
                                        d={svgPaths.p3d2aabe0}
                                        id="Vector_4"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.33333"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute bottom-[37.51%] left-[12.5%] right-[39.21%] top-1/2"
                                  data-name="Vector_5"
                                >
                                  <div className="absolute inset-[-33.37%_-8.63%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 15.8551 5.82971"
                                    >
                                      <path
                                        d={svgPaths.p27993180}
                                        id="Vector_5"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2.33333"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute h-[45.5px] left-[70px] top-0 w-[307.266px]"
                          data-name="Container"
                        >
                          <PBackgroundImageAndText3 text="02" additionalClassNames="w-[20px]" />
                          <PBackgroundImageAndText4
                            text="Data Is Everywhere, Delivers Nothing"
                            additionalClassNames="w-[290.906px]"
                          />
                        </div>
                      </div>
                      <div
                        className="absolute h-[68.25px] left-[36px] top-[106px] w-[437px]"
                        data-name="p"
                      >
                        <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[437px]">
                          CRM has accounts. Billing has payments. Support has tickets. Slack has
                          real conversations. Email has commitments. Each tool holds a piece, but no
                          one sees the whole customer.
                        </p>
                      </div>
                      <div
                        className="absolute bg-[rgba(30,42,74,0.05)] h-[38.5px] left-[36px] rounded-[11px] top-[195.25px] w-[446px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText5
                          text="You have data everywhere — but intelligence nowhere."
                          additionalClassNames="w-[327px]"
                        />
                      </div>
                    </div>
                    <div
                      className="absolute border border-[#f1f5f9] border-solid h-[577.766px] left-0 rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    />
                  </div>
                  <div
                    className="absolute bg-white h-[1.984px] left-0 rounded-[32px] top-[605.77px] w-[518px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col h-[1.984px] items-start left-0 overflow-clip rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    >
                      <div className="h-[37px] relative shrink-0 w-full" data-name="Container">
                        <div
                          className="absolute h-[49px] left-[36px] top-[36px] w-[446px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(245,68,118,0.05)] left-0 rounded-[14px] size-[49px] top-0"
                            data-name="Container"
                          >
                            <div
                              className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[28px] top-[10.5px]"
                              data-name="Container"
                            >
                              <div
                                className="h-[28px] overflow-clip relative shrink-0 w-full"
                                data-name="svg"
                              >
                                <div
                                  className="absolute contents inset-[8.33%_16.67%]"
                                  data-name="FileQuestion"
                                >
                                  <div
                                    className="absolute bottom-[29.17%] left-1/2 right-[49.96%] top-[70.83%]"
                                    data-name="Vector"
                                  >
                                    <div className="absolute inset-[-1.17px_-9971.77%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 2.34503 2.33333"
                                      >
                                        <path
                                          d="M1.16666 1.16666H1.17836"
                                          id="Vector"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2.33333"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div
                                    className="absolute inset-[8.33%_16.67%]"
                                    data-name="Vector_2"
                                  >
                                    <div className="absolute inset-[-5%_-6.25%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 21 25.6667"
                                      >
                                        <path
                                          d={svgPaths.p37a5ef00}
                                          id="Vector_2"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2.33333"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div
                                    className="absolute inset-[29.26%_37.83%_45.83%_37.92%]"
                                    data-name="Vector_3"
                                  >
                                    <div className="absolute inset-[-16.73%_-17.18%_-16.74%_-17.19%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 9.12368 9.30653"
                                      >
                                        <path
                                          d={svgPaths.p2d2f6c00}
                                          id="Vector_3"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2.33333"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[45.5px] left-[70px] top-0 w-[312.891px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText3
                              text="03"
                              additionalClassNames="w-[20.297px]"
                            />
                            <PBackgroundImageAndText4
                              text="Documents Go In, Nothing Comes Out"
                              additionalClassNames="w-[298.734px]"
                            />
                          </div>
                        </div>
                        <div
                          className="absolute h-[91px] left-[36px] top-[106px] w-[441px]"
                          data-name="p"
                        >
                          <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[441px]">{`Strategy docs in Notion. Meeting notes in Google Docs. Contracts in Dropbox. Research in PDFs. Each took real effort — but later, no one can find them, and insights don't surface when decisions are made.`}</p>
                        </div>
                        <div
                          className="absolute bg-[rgba(30,42,74,0.05)] h-[38.5px] left-[36px] rounded-[11px] top-[195.25px] w-[446px]"
                          data-name="Container"
                        >
                          <PBackgroundImageAndText5
                            text="Your best thinking becomes archived content."
                            additionalClassNames="w-[274.75px]"
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      className="absolute border border-[#f1f5f9] border-solid h-[2px] left-0 rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    />
                  </div>
                  <div
                    className="absolute bg-white h-[1.984px] left-[546px] rounded-[32px] top-[605.77px] w-[518px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col h-[1.984px] items-start left-0 overflow-clip rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    >
                      <div className="h-[37px] relative shrink-0 w-full" data-name="Container">
                        <div
                          className="absolute h-[49px] left-[36px] top-[36px] w-[446px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(245,68,118,0.05)] left-0 rounded-[14px] size-[49px] top-0"
                            data-name="Container"
                          >
                            <div
                              className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[28px] top-[10.5px]"
                              data-name="Container"
                            >
                              <div
                                className="h-[28px] overflow-clip relative shrink-0 w-full"
                                data-name="svg"
                              >
                                <div
                                  className="absolute contents inset-[8.32%_8.32%_12.49%_12.49%]"
                                  data-name="Wrench"
                                >
                                  <div
                                    className="absolute inset-[8.32%_8.32%_12.49%_12.49%]"
                                    data-name="Vector"
                                  >
                                    <div className="absolute inset-[-5.26%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 24.5058 24.5057"
                                      >
                                        <path
                                          d={svgPaths.p609d640}
                                          id="Vector"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2.33333"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[45.5px] left-[70px] top-0 w-[282.063px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText3
                              text="04"
                              additionalClassNames="w-[20.563px]"
                            />
                            <PBackgroundImageAndText4
                              text="You Do Plumbing Every Single Day"
                              additionalClassNames="w-[269.094px]"
                            />
                          </div>
                        </div>
                        <div
                          className="absolute h-[68.25px] left-[36px] top-[106px] w-[435px]"
                          data-name="p"
                        >
                          <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[22.75px] left-0 not-italic text-[#62748e] text-[14px] top-0 tracking-[-0.1504px] w-[423px]">{`Copy/paste between apps. Export/import spreadsheets. Update the same truth in three places. Chase 'where is that doc?' Rebuild dashboards because numbers don't match.`}</p>
                        </div>
                        <div
                          className="absolute bg-[rgba(30,42,74,0.05)] h-[56px] left-[36px] rounded-[11px] top-[195.25px] w-[446px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute h-[35px] left-[14px] top-[10.5px] w-[396px]"
                            data-name="p"
                          >
                            <p className="absolute font-['Inter:Bold_Italic',sans-serif] font-bold italic leading-[17.5px] left-0 text-[#1e2a4a] text-[12.25px] top-0 tracking-[-0.0179px] w-[381px]">{`You're not doing your job. You're maintaining a broken system of context.`}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      className="absolute border border-[#f1f5f9] border-solid h-[2px] left-0 rounded-[32px] top-0 w-[518px]"
                      data-name="Container"
                    />
                  </div>
                </div>
                <div
                  className="absolute h-[105.875px] left-[485px] top-[1065.44px] w-[588px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[56.875px] left-[26.19px] top-[-1px] w-[536px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[268.36px] not-italic text-[#45556c] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[533px]">{`Information exists, but it's scattered. Intelligence exists, but it evaporates. Documents exist, but they don't surface when needed.`}</p>
                  </div>
                  <div
                    className="absolute h-[28px] left-[24.01px] top-[77.88px] w-[541.578px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[0] left-[271.5px] not-italic text-[#1e2a4a] text-[21px] text-center top-[13px] tracking-[-0.3589px] whitespace-nowrap">
                      <span className="leading-[28px]">{`Work doesn't move forward. `}</span>
                      <span className="leading-[28px] text-[#f54476]">You move between tools.</span>
                    </p>
                  </div>
                </div>
              </div>
              <div
                className="absolute bg-white h-[1171.188px] left-0 top-[2770.13px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[123.188px] left-[247px] top-[112px] w-[658px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[46.203px] left-[21.16px] top-px w-[1023.422px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[512.5px] not-italic text-[#1e2a4a] text-[42px] text-center top-0 tracking-[-0.6809px] uppercase whitespace-nowrap">
                      A Workspace That Understands Your Work
                    </p>
                  </div>
                  <div
                    className="absolute h-[49px] left-[199.08px] top-[73.19px] w-[666px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[24.5px] left-[333.19px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[643px]">
                      IntegrateWise is a workspace that brings your fragments together — empowered
                      by AI that continuously turns them into usable intelligence.
                    </p>
                  </div>
                </div>
                <div
                  className="absolute gap-x-[84px] gap-y-[84px] grid grid-cols-[repeat(2,minmax(0,1fr))] grid-rows-[repeat(1,minmax(0,1fr))] h-[740px] left-[247px] pb-[9.281px] pr-[658px] pt-[488.75px] top-[319.19px] w-[658px]"
                  data-name="Container"
                >
                  <div
                    className="bg-white col-1 h-[241.969px] justify-self-stretch relative rounded-[32px] row-1 shrink-0"
                    data-name="Container"
                  >
                    <div
                      className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(245,68,118,0.1)] border-solid h-[241.969px] left-0 rounded-[32px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.1)] top-0 w-[2px]"
                      data-name="Container"
                    />
                    <div
                      className="absolute h-[241.969px] left-0 top-0 w-[72px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[169.969px] left-[36px] top-[36px] w-0"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[#f8fafc] left-0 rounded-[14px] size-[70px] top-0"
                          data-name="Container"
                        >
                          <div
                            className="absolute border border-[#f1f5f9] border-solid left-0 rounded-[14px] size-[70px] top-0"
                            data-name="Container"
                          />
                          <div className="absolute left-0 size-[70px] top-0" data-name="Container">
                            <div
                              className="absolute content-stretch flex flex-col items-start left-[17.5px] size-[35px] top-[17.5px]"
                              data-name="Container"
                            >
                              <div
                                className="h-[35px] overflow-clip relative shrink-0 w-full"
                                data-name="svg"
                              >
                                <div
                                  className="absolute contents inset-[8.33%_16.67%_8.32%_16.67%]"
                                  data-name="ShieldCheck"
                                >
                                  <div
                                    className="absolute inset-[8.33%_16.67%_8.32%_16.67%]"
                                    data-name="Vector"
                                  >
                                    <div className="absolute inset-[-5%_-6.25%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 26.25 32.0882"
                                      >
                                        <path
                                          d={svgPaths.p20c75000}
                                          id="Vector"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2.91667"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                  <div
                                    className="absolute inset-[41.67%_37.5%]"
                                    data-name="Vector_2"
                                  >
                                    <div className="absolute inset-[-25%_-16.67%]">
                                      <svg
                                        className="block size-full"
                                        fill="none"
                                        preserveAspectRatio="none"
                                        viewBox="0 0 11.6667 8.75007"
                                      >
                                        <path
                                          d={svgPaths.p4414200}
                                          id="Vector_2"
                                          stroke="var(--stroke-0, #F54476)"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2.91667"
                                        />
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute bg-[rgba(255,255,255,0)] left-0 rounded-[14px] size-[70px] top-0"
                            data-name="Container"
                          >
                            <div className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0px_2px_4px_0px_rgba(0,0,0,0.05)]" />
                          </div>
                        </div>
                        <div
                          className="absolute h-[169.969px] left-[98px] top-0 w-px"
                          data-name="Container"
                        >
                          <div
                            className="absolute h-[28px] left-0 top-0 w-[244.203px]"
                            data-name="p"
                          >
                            <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[28px] left-0 not-italic text-[#1e2a4a] text-[21px] top-[-1px] tracking-[-0.8839px] whitespace-nowrap">
                              Keeps Humans in Control
                            </p>
                          </div>
                          <div
                            className="absolute h-[127.969px] left-0 top-[41px] w-[319px]"
                            data-name="p"
                          >
                            <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[25.594px] left-0 not-italic text-[#62748e] text-[15.75px] top-[-1px] tracking-[-0.2922px] w-[318px]">
                              AI suggests. You decide. Every recommendation includes why it was
                              made, what sources it used, and what will change if executed. Every
                              action is approval-gated and auditable.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute h-[1508.563px] left-0 overflow-clip top-[3941.31px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[1508.563px] left-0 opacity-10 top-0 w-[1558px]"
                  data-name="Container"
                >
                  <div
                    className="absolute blur-[150px] left-[389.5px] rounded-[33554400px] size-[500px] top-[377.13px]"
                    data-name="Container"
                  />
                  <div
                    className="absolute bg-[#f54476] blur-[150px] left-[668.5px] rounded-[33554400px] size-[500px] top-[631.41px]"
                    data-name="Container"
                  />
                </div>
                <div
                  className="absolute h-[1284.563px] left-[219px] top-[112px] w-[1120px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[155.313px] left-[28px] top-0 w-[1064px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[42px] left-[164.44px] top-px w-[735.719px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[42px] left-[368.5px] not-italic text-[42px] text-center text-white top-0 tracking-[-0.6809px] uppercase whitespace-nowrap">
                        Where Work Actually Happens
                      </p>
                    </div>
                    <div
                      className="absolute h-[85.313px] left-[257.33px] top-[69px] w-[550px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[275.25px] not-italic text-[17.5px] text-[rgba(255,255,255,0.6)] text-center top-[-1px] tracking-[-0.4358px] w-[524px]">{`IntegrateWise isn't a background sync tool. It's where teams work. Intelligence surfaces wherever you are — with evidence and approval gates.`}</p>
                    </div>
                  </div>
                  <div
                    className="absolute gap-x-[84px] gap-y-[84px] grid grid-cols-[repeat(2,minmax(0,1fr))] grid-rows-[repeat(1,minmax(0,1fr))] h-[1045.25px] left-[28px] top-[239.31px] w-[1064px]"
                    data-name="Container"
                  >
                    <div
                      className="col-1 h-[715.188px] justify-self-stretch relative row-1 shrink-0"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[35px] left-0 top-0 w-[490px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[#f54476] h-[35px] left-0 rounded-[33554400px] shadow-[0px_0px_20px_0px_#f54476] top-0 w-[8.75px]"
                          data-name="Container"
                        />
                        <PBackgroundImageAndText6
                          text="Progressive growth"
                          additionalClassNames="w-[286.328px]"
                        />
                      </div>
                      <div
                        className="absolute h-[51.188px] left-0 top-[69px] w-[466px]"
                        data-name="p"
                      >
                        <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[25.594px] left-0 not-italic text-[15.75px] text-[rgba(255,255,255,0.6)] top-[-1px] tracking-[-0.2922px] w-[463px]">
                          You start simple, and capability unlocks as data becomes ready. No massive
                          setup. No feature overload.
                        </p>
                      </div>
                      <div
                        className="absolute h-[224px] left-0 top-[156.19px] w-[490px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[28px] left-0 top-0 w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(245,68,118,0.2)] left-0 rounded-[33554400px] size-[28px] top-0"
                            data-name="Container"
                          >
                            <div
                              className="absolute border border-[rgba(245,68,118,0.4)] border-solid left-0 rounded-[33554400px] size-[28px] top-0"
                              data-name="Container"
                            />
                            <div
                              className="absolute left-0 size-[28px] top-0"
                              data-name="Container"
                            >
                              <div
                                className="absolute content-stretch flex flex-col items-start left-[5.25px] size-[17.5px] top-[5.25px]"
                                data-name="Container"
                              >
                                <div
                                  className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                                  data-name="svg"
                                >
                                  <CheckCircleBackgroundImage />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[19.688px] left-[49px] top-0 w-[333.813px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText7
                              text="Basic workspace — start working immediately"
                              additionalClassNames="w-[334.344px]"
                            />
                          </div>
                        </div>
                        <div
                          className="absolute h-[28px] left-0 top-[49px] w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(245,68,118,0.2)] left-0 rounded-[33554400px] size-[28px] top-0"
                            data-name="Container"
                          >
                            <div
                              className="absolute border border-[rgba(245,68,118,0.4)] border-solid left-0 rounded-[33554400px] size-[28px] top-0"
                              data-name="Container"
                            />
                            <div
                              className="absolute left-0 size-[28px] top-0"
                              data-name="Container"
                            >
                              <div
                                className="absolute content-stretch flex flex-col items-start left-[5.25px] size-[17.5px] top-[5.25px]"
                                data-name="Container"
                              >
                                <div
                                  className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                                  data-name="svg"
                                >
                                  <CheckCircleBackgroundImage />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[19.688px] left-[49px] top-0 w-[342.266px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText7
                              text="Docs + AI conversations — searchable memory"
                              additionalClassNames="w-[342.813px]"
                            />
                          </div>
                        </div>
                        <div
                          className="absolute h-[28px] left-0 top-[98px] w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(245,68,118,0.2)] left-0 rounded-[33554400px] size-[28px] top-0"
                            data-name="Container"
                          >
                            <div
                              className="absolute border border-[rgba(245,68,118,0.4)] border-solid left-0 rounded-[33554400px] size-[28px] top-0"
                              data-name="Container"
                            />
                            <div
                              className="absolute left-0 size-[28px] top-0"
                              data-name="Container"
                            >
                              <div
                                className="absolute content-stretch flex flex-col items-start left-[5.25px] size-[17.5px] top-[5.25px]"
                                data-name="Container"
                              >
                                <div
                                  className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                                  data-name="svg"
                                >
                                  <CheckCircleBackgroundImage />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[19.688px] left-[49px] top-0 w-[302.641px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText7
                              text="Tool sync + context linking — unified view"
                              additionalClassNames="w-[303.641px]"
                            />
                          </div>
                        </div>
                        <div
                          className="absolute h-[28px] left-0 top-[147px] w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(245,68,118,0.2)] left-0 rounded-[33554400px] size-[28px] top-0"
                            data-name="Container"
                          >
                            <div
                              className="absolute border border-[rgba(245,68,118,0.4)] border-solid left-0 rounded-[33554400px] size-[28px] top-0"
                              data-name="Container"
                            />
                            <div
                              className="absolute left-0 size-[28px] top-0"
                              data-name="Container"
                            >
                              <div
                                className="absolute content-stretch flex flex-col items-start left-[5.25px] size-[17.5px] top-[5.25px]"
                                data-name="Container"
                              >
                                <div
                                  className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                                  data-name="svg"
                                >
                                  <CheckCircleBackgroundImage />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[19.688px] left-[49px] top-0 w-[298.969px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText7
                              text="Scores + insights — intelligence surfaces"
                              additionalClassNames="w-[298.359px]"
                            />
                          </div>
                        </div>
                        <div
                          className="absolute h-[28px] left-0 top-[196px] w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(245,68,118,0.2)] left-0 rounded-[33554400px] size-[28px] top-0"
                            data-name="Container"
                          >
                            <div
                              className="absolute border border-[rgba(245,68,118,0.4)] border-solid left-0 rounded-[33554400px] size-[28px] top-0"
                              data-name="Container"
                            />
                            <div
                              className="absolute left-0 size-[28px] top-0"
                              data-name="Container"
                            >
                              <div
                                className="absolute content-stretch flex flex-col items-start left-[5.25px] size-[17.5px] top-[5.25px]"
                                data-name="Container"
                              >
                                <div
                                  className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                                  data-name="svg"
                                >
                                  <CheckCircleBackgroundImage />
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[19.688px] left-[49px] top-0 w-[377.563px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText7
                              text="Suggested workflows + approvals — effortless work"
                              additionalClassNames="w-[378.891px]"
                            />
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] border-solid h-[279px] left-0 overflow-clip rounded-[40px] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] top-[436.19px] w-[490px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[29px] left-[35px] top-[35px] w-[418px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute h-[15px] left-0 top-0 w-[114.844px]"
                            data-name="p"
                          >
                            <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[10px] text-[rgba(255,255,255,0.4)] top-0 tracking-[3.1172px] uppercase whitespace-nowrap">
                              WITHIN WEEKS
                            </p>
                          </div>
                          <div
                            className="absolute bg-[#f54476] h-[3.5px] left-0 rounded-[33554400px] shadow-[0px_0px_15px_0px_#f54476] top-[25.5px] w-[84px]"
                            data-name="Container"
                          />
                        </div>
                        <div
                          className="absolute h-[150px] left-[35px] top-[92px] w-[418px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute h-[36px] left-0 top-0 w-[418px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute border-[rgba(255,255,255,0.05)] border-b border-solid h-[36px] left-0 top-0 w-[418px]"
                              data-name="Container"
                            />
                            <div
                              className="absolute content-stretch flex flex-col h-[21px] items-start left-0 pr-[4.484px] top-[7px] w-[147.25px]"
                              data-name="Container"
                            >
                              <PBackgroundImageAndText8 text="Information finds you" />
                            </div>
                            <div
                              className="absolute content-stretch flex flex-col h-[17.5px] items-start left-[288.53px] pr-[5.875px] top-[8.75px] w-[129.469px]"
                              data-name="Container"
                            >
                              <PBackgroundImageAndText9 text="instead of chasing it" />
                            </div>
                          </div>
                          <div
                            className="absolute h-[36px] left-0 top-[57px] w-[418px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute border-[rgba(255,255,255,0.05)] border-b border-solid h-[36px] left-0 top-0 w-[418px]"
                              data-name="Container"
                            />
                            <div
                              className="absolute content-stretch flex flex-col h-[21px] items-start left-0 pr-[5.719px] top-[7px] w-[256.438px]"
                              data-name="Container"
                            >
                              <PBackgroundImageAndText8 text="AI chats become reusable knowledge" />
                            </div>
                            <div
                              className="absolute content-stretch flex flex-col h-[17.5px] items-start left-[275.81px] pr-[5.219px] top-[8.75px] w-[142.188px]"
                              data-name="Container"
                            >
                              <PBackgroundImageAndText9 text="not lost conversations" />
                            </div>
                          </div>
                          <div
                            className="absolute h-[36px] left-0 top-[114px] w-[418px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute border-[rgba(255,255,255,0.05)] border-b border-solid h-[36px] left-0 top-0 w-[418px]"
                              data-name="Container"
                            />
                            <div
                              className="absolute content-stretch flex flex-col h-[21px] items-start left-0 pr-[3.734px] top-[7px] w-[169.969px]"
                              data-name="Container"
                            >
                              <PBackgroundImageAndText8 text="Decisions become faster" />
                            </div>
                            <div
                              className="absolute content-stretch flex flex-col h-[17.5px] items-start left-[246.28px] pr-[6.359px] top-[8.75px] w-[171.719px]"
                              data-name="Container"
                            >
                              <PBackgroundImageAndText9 text="with evidence behind them" />
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute blur-[40px] left-[376px] size-[112px] top-0"
                          data-name="Container"
                          style={{
                            backgroundImage:
                              "linear-gradient(135deg, rgba(245, 68, 118, 0.2) 0%, rgba(0, 0, 0, 0) 100%)",
                          }}
                        />
                      </div>
                    </div>
                    <div
                      className="col-2 justify-self-stretch relative row-1 self-stretch shrink-0"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[35px] left-0 top-0 w-[490px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[35px] left-0 rounded-[33554400px] top-0 w-[8.75px]"
                          data-name="Container"
                        />
                        <PBackgroundImageAndText6
                          text="Workspaces for every team"
                          additionalClassNames="w-[387.563px]"
                        />
                      </div>
                      <div
                        className="absolute h-[858.938px] left-0 top-[49px] w-[490px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[rgba(255,255,255,0.03)] h-[186.188px] left-0 rounded-[32px] top-0 w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid h-[186.188px] left-0 rounded-[32px] top-0 w-[490px]"
                            data-name="Container"
                          />
                          <div
                            className="absolute h-[186.188px] left-0 top-0 w-[490px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute h-[56px] left-[29px] top-[29px] w-[432px]"
                              data-name="Container"
                            >
                              <div
                                className="absolute bg-[rgba(255,255,255,0)] left-0 rounded-[14px] size-[56px] top-0"
                                data-name="Container"
                              >
                                <div
                                  className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(255,255,255,0.1)] border-solid left-0 rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)] size-[56px] top-0"
                                  data-name="Container"
                                />
                                <div
                                  className="absolute left-0 size-[56px] top-0"
                                  data-name="Container"
                                >
                                  <div
                                    className="absolute content-stretch flex flex-col items-start left-[14px] size-[28px] top-[14px]"
                                    data-name="Container"
                                  >
                                    <div
                                      className="h-[28px] overflow-clip relative shrink-0 w-full"
                                      data-name="svg"
                                    >
                                      <div
                                        className="absolute contents inset-[12.5%_8.33%]"
                                        data-name="UserCheck"
                                      >
                                        <div
                                          className="absolute inset-[62.5%_33.33%_12.5%_8.33%]"
                                          data-name="Vector"
                                        >
                                          <div className="absolute inset-[-16.67%_-7.14%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 18.6667 9.33333"
                                            >
                                              <path
                                                d={svgPaths.p3611a100}
                                                id="Vector"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                        <div
                                          className="absolute inset-[12.5%_45.83%_54.17%_20.83%]"
                                          data-name="Vector_2"
                                        >
                                          <div className="absolute inset-[-12.5%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 11.6667 11.6666"
                                            >
                                              <path
                                                d={svgPaths.p2f11be70}
                                                id="Vector_2"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                        <div
                                          className="absolute inset-[37.5%_8.33%_45.83%_66.67%]"
                                          data-name="Vector_3"
                                        >
                                          <div className="absolute inset-[-25%_-16.67%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 9.33333 7.00003"
                                            >
                                              <path
                                                d={svgPaths.p20b9d340}
                                                id="Vector_3"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div
                                className="absolute h-[42px] left-[77px] top-[7px] w-[263.016px]"
                                data-name="Container"
                              >
                                <PBackgroundImageAndText10
                                  text="Customer Success"
                                  additionalClassNames="w-[152.688px]"
                                />
                                <PBackgroundImageAndText11
                                  text="Proactive retention and expansion"
                                  additionalClassNames="w-[254.094px]"
                                />
                              </div>
                            </div>
                            <div
                              className="absolute h-[51.188px] left-[29px] top-[105px] w-[418px]"
                              data-name="p"
                            >
                              <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[25.594px] left-0 not-italic text-[15.75px] text-[rgba(255,255,255,0.7)] top-[-1px] tracking-[-0.2922px] w-[416px]">
                                Account health, renewals, risks, interventions — all in one place.
                                Stop rebuilding context before every call.
                              </p>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute bg-[rgba(255,255,255,0.03)] h-[211.766px] left-0 rounded-[32px] top-[207.19px] w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid h-[211.766px] left-0 rounded-[32px] top-0 w-[490px]"
                            data-name="Container"
                          />
                          <div
                            className="absolute h-[211.766px] left-0 top-0 w-[490px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute h-[56px] left-[29px] top-[29px] w-[432px]"
                              data-name="Container"
                            >
                              <div
                                className="absolute bg-[rgba(255,255,255,0)] left-0 rounded-[14px] size-[56px] top-0"
                                data-name="Container"
                              >
                                <div
                                  className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(255,255,255,0.1)] border-solid left-0 rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)] size-[56px] top-0"
                                  data-name="Container"
                                />
                                <div
                                  className="absolute left-0 size-[56px] top-0"
                                  data-name="Container"
                                >
                                  <div
                                    className="absolute content-stretch flex flex-col items-start left-[14px] size-[28px] top-[14px]"
                                    data-name="Container"
                                  >
                                    <div
                                      className="h-[28px] overflow-clip relative shrink-0 w-full"
                                      data-name="svg"
                                    >
                                      <div
                                        className="absolute contents inset-[8.33%_8.33%_16.67%_8.33%]"
                                        data-name="Briefcase"
                                      >
                                        <div
                                          className="absolute inset-[8.33%_33.33%_16.67%_33.33%]"
                                          data-name="Vector"
                                        >
                                          <div className="absolute inset-[-5.56%_-12.5%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 11.6667 23.3333"
                                            >
                                              <path
                                                d={svgPaths.p2229db80}
                                                id="Vector"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                        <div
                                          className="absolute bottom-[16.67%] left-[8.33%] right-[8.33%] top-1/4"
                                          data-name="Vector_2"
                                        >
                                          <div className="absolute inset-[-7.14%_-5%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 25.6667 18.6666"
                                            >
                                              <path
                                                d={svgPaths.p196beee0}
                                                id="Vector_2"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div
                                className="absolute h-[42px] left-[77px] top-[7px] w-[205.688px]"
                                data-name="Container"
                              >
                                <PBackgroundImageAndText10
                                  text="Sales"
                                  additionalClassNames="w-[43.734px]"
                                />
                                <PBackgroundImageAndText11
                                  text="Real-time deal intelligence"
                                  additionalClassNames="w-[198.797px]"
                                />
                              </div>
                            </div>
                            <div
                              className="absolute h-[76.781px] left-[29px] top-[105px] w-[429px]"
                              data-name="p"
                            >
                              <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[25.594px] left-0 not-italic text-[15.75px] text-[rgba(255,255,255,0.7)] top-[-1px] tracking-[-0.2922px] w-[424px]">{`Pipeline, deal context, account prep, follow-ups. Your CRM shows what happened. IntegrateWise shows what's happening now.`}</p>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute bg-[rgba(255,255,255,0.03)] h-[186.188px] left-0 rounded-[32px] top-[439.95px] w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid h-[186.188px] left-0 rounded-[32px] top-0 w-[490px]"
                            data-name="Container"
                          />
                          <div
                            className="absolute h-[186.188px] left-0 top-0 w-[490px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute h-[56px] left-[29px] top-[29px] w-[432px]"
                              data-name="Container"
                            >
                              <div
                                className="absolute bg-[#f54476] left-0 rounded-[14px] size-[56px] top-0"
                                data-name="Container"
                              >
                                <div
                                  className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(255,255,255,0.1)] border-solid left-0 rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)] size-[56px] top-0"
                                  data-name="Container"
                                />
                                <div
                                  className="absolute left-0 size-[56px] top-0"
                                  data-name="Container"
                                >
                                  <div
                                    className="absolute content-stretch flex flex-col items-start left-[14px] size-[28px] top-[14px]"
                                    data-name="Container"
                                  >
                                    <div
                                      className="h-[28px] overflow-clip relative shrink-0 w-full"
                                      data-name="svg"
                                    >
                                      <div
                                        className="absolute contents inset-[12.5%]"
                                        data-name="BarChart3"
                                      >
                                        <div className="absolute inset-[12.5%]" data-name="Vector">
                                          <div className="absolute inset-[-5.56%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 23.3333 23.3333"
                                            >
                                              <path
                                                d={svgPaths.p24b3b280}
                                                id="Vector"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                        <div
                                          className="absolute bottom-[29.17%] left-3/4 right-1/4 top-[37.5%]"
                                          data-name="Vector_2"
                                        >
                                          <div className="absolute inset-[-12.5%_-1.17px]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 2.33333 11.6666"
                                            >
                                              <path
                                                d="M1.16666 10.5V1.16666"
                                                id="Vector_2"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                        <div
                                          className="absolute inset-[20.83%_45.83%_29.17%_54.17%]"
                                          data-name="Vector_3"
                                        >
                                          <div className="absolute inset-[-8.33%_-1.17px]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 2.33333 16.3333"
                                            >
                                              <path
                                                d="M1.16666 15.1666V1.16666"
                                                id="Vector_3"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                        <VectorBackgroundImage additionalClassNames="inset-[58.33%_66.67%_29.17%_33.33%]">
                                          <path
                                            d="M1.16666 4.66666V1.16666"
                                            id="Vector_4"
                                            stroke="var(--stroke-0, white)"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2.33333"
                                          />
                                        </VectorBackgroundImage>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div
                                className="absolute h-[42px] left-[77px] top-[7px] w-[329.172px]"
                                data-name="Container"
                              >
                                <div
                                  className="absolute h-[24.5px] left-0 top-[-1px] w-[142.813px]"
                                  data-name="p"
                                >
                                  <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[24.5px] left-0 not-italic text-[17.5px] text-white top-[-1px] tracking-[-0.8733px] whitespace-nowrap">{`Finance & RevOps`}</p>
                                </div>
                                <PBackgroundImageAndText11
                                  text="Revenue intelligence without spreadsheets"
                                  additionalClassNames="w-[317.875px]"
                                />
                              </div>
                            </div>
                            <div
                              className="absolute h-[51.188px] left-[29px] top-[105px] w-[429px]"
                              data-name="p"
                            >
                              <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[25.594px] left-0 not-italic text-[15.75px] text-[rgba(255,255,255,0.7)] top-[-1px] tracking-[-0.2922px] w-[426px]">
                                Revenue health, subscriptions, billing risk — unified. No more
                                manual reconciliation between Stripe and Salesforce.
                              </p>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute bg-[rgba(255,255,255,0.03)] h-[211.766px] left-0 rounded-[32px] top-[647.14px] w-[490px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid h-[211.766px] left-0 rounded-[32px] top-0 w-[490px]"
                            data-name="Container"
                          />
                          <div
                            className="absolute h-[211.766px] left-0 top-0 w-[490px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute h-[56px] left-[29px] top-[29px] w-[432px]"
                              data-name="Container"
                            >
                              <div
                                className="absolute bg-[rgba(255,255,255,0)] left-0 rounded-[14px] size-[56px] top-0"
                                data-name="Container"
                              >
                                <div
                                  className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(255,255,255,0.1)] border-solid left-0 rounded-[14px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.25)] size-[56px] top-0"
                                  data-name="Container"
                                />
                                <div
                                  className="absolute left-0 size-[56px] top-0"
                                  data-name="Container"
                                >
                                  <div
                                    className="absolute content-stretch flex flex-col items-start left-[14px] size-[28px] top-[14px]"
                                    data-name="Container"
                                  >
                                    <div
                                      className="h-[28px] overflow-clip relative shrink-0 w-full"
                                      data-name="svg"
                                    >
                                      <div
                                        className="absolute contents inset-[8.33%_12.43%]"
                                        data-name="Settings"
                                      >
                                        <div
                                          className="absolute inset-[8.33%_12.43%]"
                                          data-name="Vector"
                                        >
                                          <div className="absolute inset-[-5%_-5.54%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 23.3744 25.6667"
                                            >
                                              <path
                                                d={svgPaths.p2f590300}
                                                id="Vector"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                        <div
                                          className="absolute inset-[37.5%]"
                                          data-name="Vector_2"
                                        >
                                          <div className="absolute inset-[-16.67%]">
                                            <svg
                                              className="block size-full"
                                              fill="none"
                                              preserveAspectRatio="none"
                                              viewBox="0 0 9.33333 9.33333"
                                            >
                                              <path
                                                d={svgPaths.p3411d400}
                                                id="Vector_2"
                                                stroke="var(--stroke-0, white)"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2.33333"
                                              />
                                            </svg>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div
                                className="absolute h-[42px] left-[77px] top-[7px] w-[274.016px]"
                                data-name="Container"
                              >
                                <PBackgroundImageAndText10
                                  text="Operations"
                                  additionalClassNames="w-[89.438px]"
                                />
                                <PBackgroundImageAndText11
                                  text="Workflow intelligence and capacity"
                                  additionalClassNames="w-[266.547px]"
                                />
                              </div>
                            </div>
                            <div
                              className="absolute h-[76.781px] left-[29px] top-[105px] w-[432px]"
                              data-name="p"
                            >
                              <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[25.594px] left-0 not-italic text-[15.75px] text-[rgba(255,255,255,0.7)] top-[-1px] tracking-[-0.2922px] w-[430px]">
                                Projects, tasks, blockers, execution context. The workspace updates
                                itself so you can focus on the work, not the plumbing.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute bg-[rgba(255,255,255,0.03)] h-[109.313px] left-0 rounded-[14px] top-[935.94px] w-[490px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute border border-[rgba(255,255,255,0.05)] border-solid h-[109.313px] left-0 rounded-[14px] top-0 w-[490px]"
                          data-name="Container"
                        />
                        <div
                          className="absolute h-[15px] left-[22px] top-[22px] w-[446px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute content-stretch flex flex-col items-start left-0 size-[14px] top-[0.5px]"
                            data-name="Container"
                          >
                            <div
                              className="h-[14px] overflow-clip relative shrink-0 w-full"
                              data-name="svg"
                            >
                              <div
                                className="absolute contents inset-[8.32%_12.49%]"
                                data-name="Zap"
                              >
                                <div className="absolute inset-[8.32%_12.49%]" data-name="Vector">
                                  <div className="absolute inset-[-5%_-5.55%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 11.6707 12.8364"
                                    >
                                      <path
                                        d={svgPaths.pa7c00}
                                        fill="var(--fill-0, #F54476)"
                                        id="Vector"
                                        stroke="var(--stroke-0, #F54476)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div
                            className="absolute h-[15px] left-[24.5px] top-0 w-[206.984px]"
                            data-name="p"
                          >
                            <p className="absolute font-['Inter:Black',sans-serif] font-black leading-[15px] left-0 not-italic text-[#f54476] text-[10px] top-0 tracking-[1.1172px] uppercase whitespace-nowrap">
                              INTELLIGENCE INSIDE EVERY PAGE
                            </p>
                          </div>
                        </div>
                        <div
                          className="absolute h-[39.813px] left-[22px] top-[47.5px] w-[437px]"
                          data-name="p"
                        >
                          <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.906px] left-0 not-italic text-[12.25px] text-[rgba(255,255,255,0.6)] top-0 tracking-[-0.0179px] w-[436px]">
                            Wherever you are, you see what changed recently, what matters next, why
                            the system thinks so, and what action is recommended — approval-gated.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute bg-white h-[907.375px] left-0 top-[5449.88px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[92.375px] left-[247px] top-[112px] w-[658px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[46.203px] left-[312.59px] top-px w-[439.641px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[220.5px] not-italic text-[#1e2a4a] text-[42px] text-center top-0 tracking-[-0.6809px] uppercase whitespace-nowrap">
                      Others Move Data.
                    </p>
                  </div>
                  <div
                    className="absolute h-[46.203px] left-[68.43px] top-[47.19px] w-[927.172px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[464.5px] not-italic text-[#f54476] text-[42px] text-center top-0 tracking-[-0.6809px] uppercase whitespace-nowrap">
                      IntegrateWise Creates Understanding.
                    </p>
                  </div>
                </div>
                <div
                  className="absolute bg-white content-stretch flex flex-col h-[507px] items-start left-[247px] rounded-[40px] top-[288.38px] w-[658px]"
                  data-name="Container"
                >
                  <div
                    className="bg-[rgba(255,255,255,0)] h-[507px] relative rounded-[40px] shrink-0 w-full"
                    data-name="Container"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute border border-[#f1f5f9] border-solid inset-0 pointer-events-none rounded-[40px] shadow-[0px_40px_80px_0px_rgba(30,42,74,0.1)]"
                    />
                  </div>
                </div>
              </div>
              <div
                className="absolute bg-white h-[870.688px] left-0 top-[6357.25px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[123.188px] left-[247px] top-[112px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[46.203px] left-[73.94px] top-px w-[917.281px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[46.2px] left-[459.5px] not-italic text-[#1e2a4a] text-[42px] text-center top-0 tracking-[-0.6809px] uppercase whitespace-nowrap">
                      Integrate with your entire ecosystem
                    </p>
                  </div>
                  <div
                    className="absolute h-[49px] left-[250.36px] top-[73.19px] w-[564px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[24.5px] left-[282.41px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[561px]">
                      IntegrateWise connects to over 100+ platforms out of the box, unifying their
                      data into a living truth layer for intelligent insights.
                    </p>
                  </div>
                </div>
                <div
                  className="absolute h-[222.5px] left-[247px] top-[319.19px] w-[1064px]"
                  data-name="Container"
                />
                <div
                  className="absolute h-[24.5px] left-[247px] opacity-30 top-[611.69px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[24.5px] left-[167.11px] top-0 w-[75.313px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col items-start left-0 size-[21px] top-[1.75px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[21px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <div className="absolute contents inset-0" data-name="Clip path group">
                          <div className="absolute contents inset-[8.33%]" data-name="Slack">
                            <SlackVectorBackgroundImage additionalClassNames="inset-[8.33%_33.33%_58.33%_54.17%] mask-position-[-11.375px_-1.75px]">
                              <path
                                d={svgPaths.p1c8c5880}
                                id="Vector"
                                stroke="var(--stroke-0, #0F172B)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.75"
                              />
                            </SlackVectorBackgroundImage>
                            <SlackVectorBackgroundImage2 additionalClassNames="inset-[29.17%_8.33%_58.33%_79.17%] mask-position-[-16.625px_-6.125px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 4.37499 4.375"
                              >
                                <path
                                  d={svgPaths.p184e3880}
                                  id="Vector_2"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </SlackVectorBackgroundImage2>
                            <SlackVectorBackgroundImage additionalClassNames="inset-[58.33%_54.17%_8.33%_33.33%] mask-position-[-7px_-12.25px]">
                              <path
                                d={svgPaths.p37f83d00}
                                id="Vector_3"
                                stroke="var(--stroke-0, #0F172B)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.75"
                              />
                            </SlackVectorBackgroundImage>
                            <SlackVectorBackgroundImage2 additionalClassNames="inset-[58.33%_79.17%_29.17%_8.33%] mask-position-[-1.75px_-12.25px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 4.375 4.37499"
                              >
                                <path
                                  d={svgPaths.p7095470}
                                  id="Vector_4"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </SlackVectorBackgroundImage2>
                            <SlackVectorBackgroundImage1 additionalClassNames="inset-[54.17%_8.33%_33.33%_58.33%] mask-position-[-12.25px_-11.375px]">
                              <path
                                d={svgPaths.pa7d5b80}
                                id="Vector_5"
                                stroke="var(--stroke-0, #0F172B)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.75"
                              />
                            </SlackVectorBackgroundImage1>
                            <SlackVectorBackgroundImage2 additionalClassNames="inset-[79.17%_29.17%_8.33%_58.33%] mask-position-[-12.25px_-16.625px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 4.37499 4.37499"
                              >
                                <path
                                  d={svgPaths.p112b7180}
                                  id="Vector_6"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </SlackVectorBackgroundImage2>
                            <SlackVectorBackgroundImage1 additionalClassNames="inset-[33.33%_58.33%_54.17%_8.33%] mask-position-[-1.75px_-7px]">
                              <path
                                d={svgPaths.p178eb880}
                                id="Vector_7"
                                stroke="var(--stroke-0, #0F172B)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.75"
                              />
                            </SlackVectorBackgroundImage1>
                            <SlackVectorBackgroundImage2 additionalClassNames="inset-[8.33%_58.33%_79.17%_29.17%] mask-position-[-6.125px_-1.75px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 4.375 4.375"
                              >
                                <path
                                  d={svgPaths.p15d9000}
                                  id="Vector_8"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </SlackVectorBackgroundImage2>
                          </div>
                        </div>
                      </div>
                    </div>
                    <PBackgroundImageAndText12
                      text="Slack"
                      additionalClassNames="left-[31.5px] top-[-1px] w-[41.859px]"
                    />
                  </div>
                  <div
                    className="absolute h-[24.5px] left-[298.44px] top-0 w-[87.766px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col items-start left-0 size-[21px] top-[1.75px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[21px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <div
                          className="absolute contents inset-[8.33%_16.62%_8.33%_8.33%]"
                          data-name="Github"
                        >
                          <div className="absolute inset-[8.33%_16.62%]" data-name="Vector">
                            <div className="absolute inset-[-5%_-6.24%]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 15.7699 19.25"
                              >
                                <path
                                  d={svgPaths.p97f00e0}
                                  id="Vector"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </div>
                          </div>
                          <div
                            className="absolute inset-[66.67%_62.5%_22.67%_8.33%]"
                            data-name="Vector_2"
                          >
                            <div className="absolute inset-[-39.06%_-14.29%]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 7.87522 3.99005"
                              >
                                <path
                                  d={svgPaths.p2c4e9b00}
                                  id="Vector_2"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <PBackgroundImageAndText12
                      text="GitHub"
                      additionalClassNames="left-[31.5px] top-[-1px] w-[54.484px]"
                    />
                  </div>
                  <div
                    className="absolute h-[24.5px] left-[442.19px] top-0 w-[61.641px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col items-start left-0 size-[21px] top-[1.75px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[21px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <div className="absolute contents inset-0" data-name="Clip path group">
                          <div className="absolute contents inset-[8.35%]" data-name="Component">
                            <ComponentVectorBackgroundImage additionalClassNames="inset-[35.93%_8.35%_35.93%_63.51%] mask-position-[-13.338px_-7.545px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 7.6585 7.65939"
                              >
                                <path
                                  d={svgPaths.p185bd200}
                                  id="Vector"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </ComponentVectorBackgroundImage>
                            <ComponentVectorBackgroundImage additionalClassNames="inset-[35.93%_63.51%_35.93%_8.35%] mask-position-[-1.754px_-7.545px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 7.65937 7.65939"
                              >
                                <path
                                  d={svgPaths.p50e5b80}
                                  id="Vector_2"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </ComponentVectorBackgroundImage>
                            <div
                              className="absolute inset-[63.51%_35.93%_8.35%_35.93%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-7.545px_-13.338px] mask-size-[21px_21px]"
                              data-name="Vector_3"
                              style={{ maskImage: `url('${imgVector}')` }}
                            >
                              <div className="absolute inset-[-14.81%_-14.8%]">
                                <svg
                                  className="block size-full"
                                  fill="none"
                                  preserveAspectRatio="none"
                                  viewBox="0 0 7.66023 7.6585"
                                >
                                  <path
                                    d={svgPaths.p2b5c5900}
                                    id="Vector_3"
                                    stroke="var(--stroke-0, #0F172B)"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="1.75"
                                  />
                                </svg>
                              </div>
                            </div>
                            <ComponentVectorBackgroundImage additionalClassNames="inset-[8.35%_35.93%_63.51%_35.93%] mask-position-[-7.545px_-1.754px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 7.65939 7.6585"
                              >
                                <path
                                  d={svgPaths.p753ba00}
                                  id="Vector_4"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </ComponentVectorBackgroundImage>
                          </div>
                        </div>
                      </div>
                    </div>
                    <PBackgroundImageAndText12
                      text="Jira"
                      additionalClassNames="left-[31.5px] top-[-1px] w-[27.703px]"
                    />
                  </div>
                  <div
                    className="absolute h-[24.5px] left-[559.83px] top-0 w-[103.922px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute content-stretch flex flex-col items-start left-0 size-[21px] top-[1.75px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[21px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <div className="absolute contents inset-0" data-name="Clip path group">
                          <div className="absolute contents inset-[8.33%]" data-name="Activity">
                            <VectorBackgroundImage3 additionalClassNames="inset-[8.33%] mask-position-[-1.75px_-1.75px]">
                              <svg
                                className="block size-full"
                                fill="none"
                                preserveAspectRatio="none"
                                viewBox="0 0 19.25 19.25"
                              >
                                <path
                                  d={svgPaths.p2758bd00}
                                  id="Vector"
                                  stroke="var(--stroke-0, #0F172B)"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.75"
                                />
                              </svg>
                            </VectorBackgroundImage3>
                          </div>
                        </div>
                      </div>
                    </div>
                    <PBackgroundImageAndText12
                      text="Mixpanel"
                      additionalClassNames="left-[31.5px] top-[-1px] w-[70.234px]"
                    />
                  </div>
                  <div
                    className="absolute h-[24.5px] left-[719.77px] top-0 w-[48.422px]"
                    data-name="Container"
                  >
                    <PBackgroundImageAndText12
                      text="Stripe"
                      additionalClassNames="left-0 top-0 w-[45.609px]"
                    />
                  </div>
                  <div
                    className="absolute h-[24.5px] left-[824.19px] top-0 w-[72.688px]"
                    data-name="Container"
                  >
                    <PBackgroundImageAndText12
                      text="Segment"
                      additionalClassNames="left-0 top-0 w-[69.984px]"
                    />
                  </div>
                </div>
                <div
                  className="absolute bg-[#1e2a4a] h-[52.5px] left-[615.38px] rounded-[33554400px] shadow-[0px_25px_50px_0px_rgba(30,42,74,0.2)] top-[706.19px] w-[327.188px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[17.5px] left-[39.11px] top-[17.5px] w-[222.781px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[17.5px] left-[111.5px] not-italic text-[12.25px] text-center text-white top-0 tracking-[1.2071px] uppercase whitespace-nowrap">{`VIEW ALL 100+ INTEGRATIONS `}</p>
                  </div>
                  <div
                    className="absolute content-stretch flex flex-col items-start left-[274.69px] size-[17.5px] top-[17.5px]"
                    data-name="Container"
                  >
                    <div
                      className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                      data-name="svg"
                    >
                      <div className="absolute contents inset-[20.83%]" data-name="ArrowRight">
                        <VectorBackgroundImage1>
                          <path
                            d="M0.729165 0.729165H10.9375"
                            id="Vector"
                            stroke="var(--stroke-0, white)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.45833"
                          />
                        </VectorBackgroundImage1>
                        <VectorBackgroundImage2>
                          <path
                            d={svgPaths.p1e41ff00}
                            id="Vector_2"
                            stroke="var(--stroke-0, white)"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.45833"
                          />
                        </VectorBackgroundImage2>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute bg-white h-[1223.313px] left-0 top-[7227.94px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[155.313px] left-[247px] top-[112px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[42px] left-[130.64px] top-px w-[802.438px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[42px] left-[401px] not-italic text-[#1e2a4a] text-[42px] text-center top-0 tracking-[-0.6809px] uppercase whitespace-nowrap">
                      What You Get with IntegrateWise
                    </p>
                  </div>
                  <div
                    className="absolute h-[85.313px] left-[271.25px] top-[69px] w-[522px]"
                    data-name="p"
                  >
                    <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[28.438px] left-[261.31px] not-italic text-[#62748e] text-[17.5px] text-center top-[-1px] tracking-[-0.4358px] w-[520px]">
                      Not another tool to manage. A workspace that eliminates the fragmentation tax
                      and turns your existing work into compounding intelligence.
                    </p>
                  </div>
                </div>
                <div
                  className="absolute h-[634px] left-[247px] top-[351.3px] w-[1064px]"
                  data-name="Container"
                />
                <div
                  className="absolute h-[56px] left-[247px] top-[1055.3px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute content-stretch flex h-[14px] items-start left-[272.48px] top-0 w-[519.359px]"
                    data-name="p"
                  >
                    <p className="font-['Inter:Bold',sans-serif] font-bold leading-[14px] not-italic relative shrink-0 text-[#90a1b9] text-[10.5px] text-center tracking-[1.1423px] uppercase whitespace-nowrap">
                      This is the difference between integration and integration intelligence.
                    </p>
                  </div>
                  <div
                    className="absolute h-[17.5px] left-[406.94px] top-[38px] w-[250.094px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[17.5px] left-[4.09px] top-0 w-[214.828px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[17.5px] left-[107.5px] not-italic text-[#3f5185] text-[12.25px] text-center top-0 tracking-[1.2071px] uppercase whitespace-nowrap">{`EXPLORE THE ARCHITECTURE `}</p>
                    </div>
                    <div
                      className="absolute content-stretch flex flex-col items-start left-[232.61px] size-[17.5px] top-0"
                      data-name="Container"
                    >
                      <div
                        className="h-[17.5px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <div className="absolute contents inset-[20.83%]" data-name="ArrowRight">
                          <VectorBackgroundImage1>
                            <path
                              d="M0.729165 0.729165H10.9375"
                              id="Vector"
                              stroke="var(--stroke-0, #3F5185)"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.45833"
                            />
                          </VectorBackgroundImage1>
                          <VectorBackgroundImage2>
                            <path
                              d={svgPaths.p1e41ff00}
                              id="Vector_2"
                              stroke="var(--stroke-0, #3F5185)"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.45833"
                            />
                          </VectorBackgroundImage2>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute bg-white h-[1462.25px] left-0 overflow-clip top-[8451.25px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute content-stretch flex flex-col gap-[84px] h-[1238.25px] items-start left-[219px] pl-[28px] top-[112px] w-[714px]"
                  data-name="Container"
                >
                  <div className="h-[230.844px] shrink-0 w-[658px]" data-name="Container" />
                  <div className="h-[594.391px] shrink-0 w-[658px]" data-name="Container" />
                </div>
              </div>
              <div
                className="absolute bg-[#1e2a4a] h-[543.25px] left-0 top-[9913.5px] w-[1152px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[194.75px] left-[247px] top-[70px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute h-[194.75px] left-0 top-0 w-[336px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[24.5px] left-0 top-0 w-[154.438px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute content-stretch flex flex-col h-[17px] items-start left-0 top-[3.75px] w-[36px]"
                        data-name="Container"
                      >
                        <div
                          className="h-[17px] overflow-clip relative shrink-0 w-full"
                          data-name="svg"
                        >
                          <div className="absolute contents inset-0" data-name="Clip path group">
                            <div
                              className="absolute contents inset-[1.23%_0.21%_2.13%_0]"
                              data-name="svg"
                            >
                              <VectorBackgroundImage4>
                                <path
                                  d={svgPaths.p2c3ea100}
                                  fill="var(--fill-0, white)"
                                  fillOpacity="0.9"
                                  id="Vector"
                                />
                              </VectorBackgroundImage4>
                              <VectorBackgroundImage5>
                                <path
                                  d={svgPaths.p12ec7100}
                                  fill="var(--fill-0, white)"
                                  fillOpacity="0.7"
                                  id="Vector_2"
                                />
                              </VectorBackgroundImage5>
                              <VectorBackgroundImage6>
                                <path
                                  d={svgPaths.p38c566d0}
                                  fill="var(--fill-0, white)"
                                  fillOpacity="0.9"
                                  id="Vector_3"
                                />
                              </VectorBackgroundImage6>
                              <VectorBackgroundImage7>
                                <path
                                  d={svgPaths.p13dc6480}
                                  fill="var(--fill-0, white)"
                                  fillOpacity="0.8"
                                  id="Vector_4"
                                />
                              </VectorBackgroundImage7>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute content-stretch flex flex-col h-[24.5px] items-start left-[43px] pr-[2.266px] pt-[-1px] top-0 w-[111.438px]"
                        data-name="Container"
                      >
                        <div className="h-[24.5px] relative shrink-0 w-full" data-name="p">
                          <BackgroundImage
                            text="Integrate"
                            text1="Wise"
                            additionalClassNames="top-[12px]"
                          />
                        </div>
                      </div>
                    </div>
                    <PBackgroundImageAndText13
                      text="The integration intelligence workspace that makes your tools smarter every day — empowered by AI, with humans always in control."
                      additionalClassNames="w-[249px]"
                    />
                    <div
                      className="absolute h-[31.5px] left-0 top-[142.63px] w-[336px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute bg-[rgba(255,255,255,0.05)] left-0 rounded-[7px] size-[31.5px] top-0"
                        data-name="Container"
                      >
                        <div
                          className="absolute content-stretch flex flex-col items-start left-[8.75px] size-[14px] top-[8.75px]"
                          data-name="Container"
                        >
                          <div
                            className="h-[14px] overflow-clip relative shrink-0 w-full"
                            data-name="svg"
                          >
                            <div
                              className="absolute contents inset-[16.63%_8.33%_12.5%_8.33%]"
                              data-name="social.icon"
                            >
                              <div
                                className="absolute inset-[16.63%_8.33%_12.5%_8.33%]"
                                data-name="Vector"
                              >
                                <div className="absolute inset-[-5.88%_-5%_-5.91%_-5%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 12.8334 11.0905"
                                  >
                                    <path
                                      d={svgPaths.p29796300}
                                      id="Vector"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute bg-[rgba(255,255,255,0.05)] left-[42px] rounded-[7px] size-[31.5px] top-0"
                        data-name="Container"
                      >
                        <div
                          className="absolute content-stretch flex flex-col items-start left-[8.75px] size-[14px] top-[8.75px]"
                          data-name="Container"
                        >
                          <div
                            className="h-[14px] overflow-clip relative shrink-0 w-full"
                            data-name="svg"
                          >
                            <div
                              className="absolute contents inset-[8.33%_8.33%_12.5%_8.33%]"
                              data-name="social.icon"
                            >
                              <div
                                className="absolute inset-[33.33%_8.33%_12.5%_41.67%]"
                                data-name="Vector"
                              >
                                <div className="absolute inset-[-7.69%_-8.33%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 8.16664 8.75"
                                  >
                                    <path
                                      d={svgPaths.p2aaa4900}
                                      id="Vector"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                              <div
                                className="absolute bottom-[12.5%] left-[8.33%] right-3/4 top-[37.5%]"
                                data-name="Vector_2"
                              >
                                <div className="absolute inset-[-8.33%_-25%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 3.5 8.16667"
                                  >
                                    <path
                                      d={svgPaths.p2e967600}
                                      id="Vector_2"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                              <div
                                className="absolute bottom-3/4 left-[8.33%] right-3/4 top-[8.33%]"
                                data-name="Vector_3"
                              >
                                <div className="absolute inset-[-25%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 3.5 3.5"
                                  >
                                    <path
                                      d={svgPaths.p2a1ce100}
                                      id="Vector_3"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute bg-[rgba(255,255,255,0.05)] left-[84px] rounded-[7px] size-[31.5px] top-0"
                        data-name="Container"
                      >
                        <div
                          className="absolute content-stretch flex flex-col items-start left-[8.75px] size-[14px] top-[8.75px]"
                          data-name="Container"
                        >
                          <div
                            className="h-[14px] overflow-clip relative shrink-0 w-full"
                            data-name="svg"
                          >
                            <div
                              className="absolute contents inset-[8.33%_16.62%_8.33%_8.33%]"
                              data-name="social.icon"
                            >
                              <div className="absolute inset-[8.33%_16.62%]" data-name="Vector">
                                <div className="absolute inset-[-5%_-6.24%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 10.5133 12.8333"
                                  >
                                    <path
                                      d={svgPaths.p501fb00}
                                      id="Vector"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                              <div
                                className="absolute inset-[66.67%_62.5%_22.67%_8.33%]"
                                data-name="Vector_2"
                              >
                                <div className="absolute inset-[-39.06%_-14.29%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 5.25015 2.66005"
                                  >
                                    <path
                                      d={svgPaths.p1e7e000}
                                      id="Vector_2"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute bg-[rgba(255,255,255,0.05)] left-[126px] rounded-[7px] size-[31.5px] top-0"
                        data-name="Container"
                      >
                        <div
                          className="absolute content-stretch flex flex-col items-start left-[8.75px] size-[14px] top-[8.75px]"
                          data-name="Container"
                        >
                          <div
                            className="h-[14px] overflow-clip relative shrink-0 w-full"
                            data-name="svg"
                          >
                            <div
                              className="absolute contents inset-[16.67%_8.33%]"
                              data-name="social.icon"
                            >
                              <div className="absolute inset-[16.67%_8.33%]" data-name="Vector">
                                <div className="absolute inset-[-6.25%_-5%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 12.8333 10.5"
                                  >
                                    <path
                                      d={svgPaths.p2642ad80}
                                      id="Vector"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                              <div
                                className="absolute inset-[29.17%_8.33%_45.85%_8.33%]"
                                data-name="Vector_2"
                              >
                                <div className="absolute inset-[-16.68%_-5%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 12.8334 4.66442"
                                  >
                                    <path
                                      d={svgPaths.p3fe0ad00}
                                      id="Vector_2"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeOpacity="0.3"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[194.75px] left-[364px] top-0 w-[154px]"
                    data-name="Container"
                  >
                    <BackgroundImageAndText1 text="Platform" additionalClassNames="w-[79.672px]" />
                    <div
                      className="absolute h-[160.75px] left-0 top-[34px] w-[154px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[19.5px] left-0 top-0 w-[58.297px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[58.297px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[29.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Overview
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[28.25px] w-[76.094px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[76.094px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[38.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Architecture
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[56.5px] w-[53.438px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[53.438px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[27px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Features
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[84.75px] w-[50.938px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[50.938px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[25.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Security
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[113px] w-[133.328px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[133.328px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[67px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Enterprise Integration
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[141.25px] w-[52.672px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[52.672px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[26.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            AI Pillars
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[194.75px] left-[546px] top-0 w-[154px]"
                    data-name="Container"
                  >
                    <BackgroundImageAndText1 text="Solutions" additionalClassNames="w-[85.469px]" />
                    <div
                      className="absolute h-[160.75px] left-0 top-[34px] w-[154px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[19.5px] left-0 top-0 w-[65.484px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[65.484px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[33px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Use Cases
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[28.25px] w-[115.625px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[115.625px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[58px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Customer Success
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[56.5px] w-[124.297px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[124.297px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[62.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Revenue Operations
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[84.75px] w-[109px]"
                        data-name="Container"
                      >
                        <div className="absolute h-[19.5px] left-0 top-0 w-[109px]" data-name="p">
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[54px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">{`Founders & Execs`}</p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[113px] w-[67.859px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText14
                          text="Operations"
                          additionalClassNames="w-[67.859px]"
                        />
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[141.25px] w-[77.875px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[77.875px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[39px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">{`IT & Security`}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[194.75px] left-[728px] top-0 w-[154px]"
                    data-name="Container"
                  >
                    <BackgroundImageAndText1 text="Resources" additionalClassNames="w-[88.563px]" />
                    <div
                      className="absolute h-[160.75px] left-0 top-[34px] w-[154px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[19.5px] left-0 top-0 w-[27.297px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[27.297px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[14px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Blog
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[28.25px] w-[94.125px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[94.125px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[47.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Documentation
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[56.5px] w-[42.984px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[42.984px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[21px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Guides
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[84.75px] w-[57.547px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[57.547px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[29px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Webinars
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[113px] w-[81px]"
                        data-name="Container"
                      >
                        <div className="absolute h-[19.5px] left-0 top-0 w-[81px]" data-name="p">
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[40px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Case Studies
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[141.25px] w-[67.359px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText14
                          text="Newsletter"
                          additionalClassNames="w-[67.359px]"
                        />
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[194.75px] left-[910px] top-0 w-[154px]"
                    data-name="Container"
                  >
                    <BackgroundImageAndText1 text="Company" additionalClassNames="w-[74.641px]" />
                    <div
                      className="absolute h-[132.5px] left-0 top-[34px] w-[154px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[19.5px] left-0 top-0 w-[49.078px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText15
                          text="Contact"
                          additionalClassNames="w-[49.078px]"
                        />
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[28.25px] w-[42.422px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[42.422px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[21.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Pricing
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[56.5px] w-[49.688px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText15
                          text="Support"
                          additionalClassNames="w-[49.688px]"
                        />
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[84.75px] w-[33.266px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[33.266px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[17px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Legal
                          </p>
                        </div>
                      </div>
                      <div
                        className="absolute h-[19.5px] left-0 top-[113px] w-[48.406px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[19.5px] left-0 top-0 w-[48.406px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Medium',sans-serif] font-medium leading-[19.5px] left-[24.5px] not-italic text-[13px] text-[rgba(255,255,255,0.4)] text-center top-0 tracking-[-0.0762px] whitespace-nowrap">
                            Careers
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className="absolute bg-[rgba(255,255,255,0.05)] h-[100px] left-[247px] rounded-[14px] top-[320.75px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute border border-[rgba(255,255,255,0.05)] border-solid h-[100px] left-0 rounded-[14px] top-0 w-[1064px]"
                    data-name="Container"
                  />
                  <div
                    className="absolute h-[42px] left-[29px] top-[29px] w-[1006px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[42px] left-0 top-0 w-[670.906px]"
                      data-name="Container"
                    >
                      <div className="absolute h-[21px] left-0 top-0 w-[188.797px]" data-name="p">
                        <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[21px] left-0 not-italic text-[14px] text-white top-0 tracking-[-0.1504px] whitespace-nowrap">
                          Stay in the Intelligence Loop
                        </p>
                      </div>
                      <div
                        className="absolute h-[17.5px] left-0 top-[24.5px] w-[609.031px]"
                        data-name="p"
                      >
                        <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[17.5px] left-0 not-italic text-[12.25px] text-[rgba(255,255,255,0.4)] top-0 tracking-[-0.0179px] whitespace-nowrap">
                          Weekly insights on integration intelligence, product updates, and best
                          practices. Join 2,400+ subscribers.
                        </p>
                      </div>
                    </div>
                    <div
                      className="absolute h-[37px] left-[688.41px] top-[2.5px] w-[317.594px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute bg-[rgba(255,255,255,0.1)] h-[37px] left-0 rounded-[7px] top-0 w-[196px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[37px] left-0 overflow-clip rounded-[7px] top-0 w-[196px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute h-[37px] left-0 top-0 w-[196px]"
                            data-name="Container"
                          >
                            <div
                              className="absolute content-stretch flex h-[15px] items-start left-[14px] top-[11px] w-[112.875px]"
                              data-name="p"
                            >
                              <p className="font-['Inter:Regular',sans-serif] font-normal leading-[normal] not-italic relative shrink-0 text-[12.25px] text-[rgba(255,255,255,0.25)] tracking-[-0.0179px] whitespace-nowrap">
                                you@company.com
                              </p>
                            </div>
                          </div>
                        </div>
                        <div
                          className="absolute border border-[rgba(255,255,255,0.1)] border-solid h-[37px] left-0 rounded-[7px] top-0 w-[196px]"
                          data-name="Container"
                        />
                      </div>
                      <div
                        className="absolute bg-[#f54476] h-[37px] left-[203px] rounded-[7px] top-0 w-[114.594px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[17.5px] left-[18.6px] top-[9.75px] w-[60.797px]"
                          data-name="p"
                        >
                          <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[17.5px] left-[30.5px] not-italic text-[12.25px] text-center text-white top-0 tracking-[-0.0179px] whitespace-nowrap">{`Subscribe `}</p>
                        </div>
                        <div
                          className="absolute content-stretch flex flex-col items-start left-[84.86px] size-[12.25px] top-[12.38px]"
                          data-name="Container"
                        >
                          <div
                            className="h-[12.25px] overflow-clip relative shrink-0 w-full"
                            data-name="svg"
                          >
                            <div
                              className="absolute contents inset-[20.83%]"
                              data-name="ArrowRight"
                            >
                              <div
                                className="absolute bottom-1/2 left-[20.83%] right-[20.83%] top-1/2"
                                data-name="Vector"
                              >
                                <div className="absolute inset-[-0.51px_-7.14%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 8.16667 1.02083"
                                  >
                                    <path
                                      d="M0.510415 0.510415H7.65625"
                                      id="Vector"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.02083"
                                    />
                                  </svg>
                                </div>
                              </div>
                              <div
                                className="absolute bottom-[20.83%] left-1/2 right-[20.83%] top-[20.83%]"
                                data-name="Vector_2"
                              >
                                <div className="absolute inset-[-7.14%_-14.29%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 4.59375 8.16667"
                                  >
                                    <path
                                      d={svgPaths.p16789ca0}
                                      id="Vector_2"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.02083"
                                    />
                                  </svg>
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
                  className="absolute h-[45.5px] left-[247px] top-[462.75px] w-[1064px]"
                  data-name="Container"
                >
                  <div
                    className="absolute border-[rgba(255,255,255,0.05)] border-solid border-t h-[45.5px] left-0 top-0 w-[1064px]"
                    data-name="Container"
                  />
                  <div
                    className="absolute h-[16.5px] left-0 top-[15px] w-[415.719px]"
                    data-name="Container"
                  >
                    <PBackgroundImageAndText16
                      text="© 2026 IntegrateWise Inc."
                      additionalClassNames="left-0 w-[188.828px]"
                    />
                    <PBackgroundImageAndText16
                      text="San Francisco · Bangalore"
                      additionalClassNames="left-[213.91px] w-[197.172px]"
                    />
                  </div>
                  <div
                    className="absolute h-[16.5px] left-[791.73px] top-[15px] w-[272.266px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[16.5px] left-[0.58px] top-0 w-[56.844px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[28px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
                        Privacy
                      </p>
                    </div>
                    <BackgroundImageAndText2
                      text="Terms"
                      additionalClassNames="left-[74.67px] w-[44.406px]"
                    />
                    <BackgroundImageAndText3
                      text="Security"
                      additionalClassNames="left-[138.23px] w-[65.188px]"
                    />
                    <div
                      className="absolute h-[16.5px] left-[221.93px] top-0 w-[50.391px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.5px] left-[25px] not-italic text-[11px] text-[rgba(255,255,255,0.2)] text-center top-0 tracking-[1.1645px] uppercase whitespace-nowrap">
                        Status
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="absolute bg-[#1e2a4a] h-[740px] left-[821px] rounded-[40px] top-[3089.33px] w-[490px]"
              data-name="Container"
            >
              <div
                className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(255,255,255,0.05)] border-solid h-[740px] left-0 rounded-[40px] shadow-[0px_25px_50px_0px_rgba(30,42,74,0.4)] top-0 w-[490px]"
                data-name="Container"
              />
              <div
                className="absolute h-[15px] left-[36px] top-[36px] w-[418px]"
                data-name="Container"
              >
                <div
                  className="absolute content-stretch flex flex-col h-[15px] items-start left-0 top-0 w-[32px]"
                  data-name="Container"
                >
                  <div className="h-[15px] overflow-clip relative shrink-0 w-full" data-name="svg">
                    <div className="absolute contents inset-0" data-name="Clip path group">
                      <div
                        className="absolute contents inset-[0.87%_0.21%_1.77%_0]"
                        data-name="svg"
                      >
                        <div
                          className="absolute inset-[0.87%_28.55%_33.04%_54.97%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-17.591px_-0.13px] mask-size-[32px_15px]"
                          data-name="Vector"
                          style={{ maskImage: `url('${imgVector2}')` }}
                        >
                          <svg
                            className="absolute block size-full"
                            fill="none"
                            preserveAspectRatio="none"
                            viewBox="0 0 5.27136 9.91426"
                          >
                            <path d={svgPaths.p24e5300} fill="var(--fill-0, #3F5185)" id="Vector" />
                          </svg>
                        </div>
                        <div
                          className="absolute inset-[1%_6.46%_2.3%_0] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[0px_-0.15px] mask-size-[32px_15px]"
                          data-name="Vector_2"
                          style={{ maskImage: `url('${imgVector2}')` }}
                        >
                          <svg
                            className="absolute block size-full"
                            fill="none"
                            preserveAspectRatio="none"
                            viewBox="0 0 29.932 14.5057"
                          >
                            <path
                              d={svgPaths.p2e542380}
                              fill="var(--fill-0, #1E2A4A)"
                              id="Vector_2"
                            />
                          </svg>
                        </div>
                        <div
                          className="absolute inset-[32.18%_56.9%_1.77%_26.65%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-8.527px_-4.828px] mask-size-[32px_15px]"
                          data-name="Vector_3"
                          style={{ maskImage: `url('${imgVector2}')` }}
                        >
                          <svg
                            className="absolute block size-full"
                            fill="none"
                            preserveAspectRatio="none"
                            viewBox="0 0 5.26559 9.90641"
                          >
                            <path
                              d={svgPaths.p1557ba00}
                              fill="var(--fill-0, #3F5185)"
                              id="Vector_3"
                            />
                          </svg>
                        </div>
                        <div
                          className="absolute inset-[32.08%_0.21%_32.83%_83.34%] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-position-[-26.668px_-4.812px] mask-size-[32px_15px]"
                          data-name="Vector_4"
                          style={{ maskImage: `url('${imgVector2}')` }}
                        >
                          <svg
                            className="absolute block size-full"
                            fill="none"
                            preserveAspectRatio="none"
                            viewBox="0 0 5.2635 5.2635"
                          >
                            <path
                              d={svgPaths.p34b7d00}
                              fill="var(--fill-0, #F54476)"
                              id="Vector_4"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className="absolute content-stretch flex flex-col h-[14px] items-start left-[42.5px] pr-[4.813px] top-[0.5px] w-[176.688px]"
                  data-name="Container"
                >
                  <div
                    className="content-stretch flex h-[14px] items-start relative shrink-0 w-full"
                    data-name="p"
                  >
                    <p className="font-['Inter:Black',sans-serif] font-black leading-[14px] not-italic relative shrink-0 text-[10.5px] text-[rgba(255,255,255,0.3)] tracking-[3.2423px] uppercase whitespace-nowrap">
                      INTELLIGENCE LAYER
                    </p>
                  </div>
                </div>
              </div>
              <div
                className="absolute h-[618px] left-[36px] top-[86px] w-[418px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[167.5px] left-0 top-[339.5px] w-[418px]"
                  data-name="Container"
                >
                  <div
                    className="absolute bg-[rgba(255,255,255,0.04)] h-[146.5px] left-0 rounded-[14px] top-0 w-[418px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute border border-[rgba(255,255,255,0.1)] border-solid h-[146.5px] left-0 rounded-[14px] top-0 w-[418px]"
                      data-name="Container"
                    />
                    <div
                      className="absolute h-[146.5px] left-0 top-0 w-[418px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute bg-[#f54476] left-[15px] rounded-[11px] size-[35px] top-[15px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(255,255,255,0.1)] border-solid left-0 rounded-[11px] shadow-[0px_10px_15px_0px_rgba(0,0,0,0.1),0px_4px_6px_0px_rgba(0,0,0,0.1)] size-[35px] top-0"
                          data-name="Container"
                        />
                        <div className="absolute left-0 size-[35px] top-0" data-name="Container">
                          <div
                            className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[14px] top-[10.5px]"
                            data-name="Container"
                          >
                            <div
                              className="h-[14px] overflow-clip relative shrink-0 w-full"
                              data-name="svg"
                            >
                              <div
                                className="absolute contents inset-[8.3%_14.58%_8.35%_8.33%]"
                                data-name="BrainCircuit"
                              >
                                <div
                                  className="absolute bottom-[8.35%] left-[8.33%] right-1/2 top-[8.3%]"
                                  data-name="Vector"
                                >
                                  <div className="absolute inset-[-5%_-10%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 7.00048 12.836"
                                    >
                                      <path
                                        d={svgPaths.p337ed400}
                                        id="Vector"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute bottom-[45.83%] left-[37.5%] right-1/2 top-[37.5%]"
                                  data-name="Vector_2"
                                >
                                  <div className="absolute inset-[-25%_-33.33%_-25.01%_-33.34%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 2.91684 3.50017"
                                    >
                                      <path
                                        d={svgPaths.p323d0b00}
                                        id="Vector_2"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[21.35%_73.33%_72.92%_25.01%]"
                                  data-name="Vector_3"
                                >
                                  <div className="absolute inset-[-72.73%_-251.3%_-72.74%_-251.26%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 1.39895 1.96887"
                                    >
                                      <path
                                        d={svgPaths.p1737d280}
                                        id="Vector_3"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[43.75%_83.08%_54.6%_14.49%]"
                                  data-name="Vector_4"
                                >
                                  <div className="absolute inset-[-252.57%_-170.97%_-252.53%_-170.95%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 1.50804 1.39779"
                                    >
                                      <path
                                        d={svgPaths.p16aaec40}
                                        id="Vector_4"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute bottom-1/4 left-[16.8%] right-3/4 top-[72.85%]"
                                  data-name="Vector_5"
                                >
                                  <div className="absolute inset-[-193.83%_-50.84%_-193.8%_-50.85%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 2.31419 1.46777"
                                    >
                                      <path
                                        d={svgPaths.p2bbdf080}
                                        id="Vector_5"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute bottom-[45.83%] left-1/2 right-[33.33%] top-[54.17%]"
                                  data-name="Vector_6"
                                >
                                  <div className="absolute inset-[-0.58px_-25%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 3.5 1.16667"
                                    >
                                      <path
                                        d="M0.583335 0.583335H2.91667"
                                        id="Vector_6"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute bottom-[12.5%] left-1/2 right-[16.67%] top-3/4"
                                  data-name="Vector_7"
                                >
                                  <div className="absolute inset-[-33.33%_-12.5%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 5.83337 2.91667"
                                    >
                                      <path
                                        d={svgPaths.p29fc3000}
                                        id="Vector_7"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute bottom-[66.67%] left-1/2 right-[16.67%] top-[33.33%]"
                                  data-name="Vector_8"
                                >
                                  <div className="absolute inset-[-0.58px_-12.5%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 5.83337 1.16667"
                                    >
                                      <path
                                        d="M0.583335 0.583335H5.25004"
                                        id="Vector_8"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute bottom-[66.67%] left-[66.67%] right-1/4 top-[12.5%]"
                                  data-name="Vector_9"
                                >
                                  <div className="absolute inset-[-20%_-50%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 2.33334 4.08334"
                                    >
                                      <path
                                        d={svgPaths.p19da7000}
                                        id="Vector_9"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[52.08%_31.25%_43.75%_64.58%]"
                                  data-name="Vector_10"
                                >
                                  <div className="absolute inset-[-100%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 1.75 1.75"
                                    >
                                      <path
                                        d={svgPaths.p8243200}
                                        id="Vector_10"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[10.42%_22.92%_85.42%_72.92%]"
                                  data-name="Vector_11"
                                >
                                  <div className="absolute inset-[-100%_-99.99%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 1.75007 1.75001"
                                    >
                                      <path
                                        d={svgPaths.p1f7a6e00}
                                        id="Vector_11"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[85.42%_14.58%_10.42%_81.25%]"
                                  data-name="Vector_12"
                                >
                                  <div className="absolute inset-[-99.99%_-100.01%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 1.74997 1.75007"
                                    >
                                      <path
                                        d={svgPaths.p3d152480}
                                        id="Vector_12"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                                <div
                                  className="absolute inset-[31.25%_14.58%_64.58%_81.25%]"
                                  data-name="Vector_13"
                                >
                                  <div className="absolute inset-[-100%_-100.01%]">
                                    <svg
                                      className="block size-full"
                                      fill="none"
                                      preserveAspectRatio="none"
                                      viewBox="0 0 1.74997 1.75"
                                    >
                                      <path
                                        d={svgPaths.p2902bb80}
                                        id="Vector_13"
                                        stroke="var(--stroke-0, white)"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.16667"
                                      />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="absolute h-[116.5px] left-[64px] top-[15px] w-[339px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute h-[17.5px] left-0 top-0 w-[339px]"
                          data-name="Container"
                        >
                          <PBackgroundImageAndText17
                            text="03"
                            additionalClassNames="w-[16.297px]"
                          />
                          <div
                            className="absolute content-stretch flex flex-col h-[17.5px] items-start left-[26.8px] pr-[3.141px] top-0 w-[72.125px]"
                            data-name="Container"
                          >
                            <PBackgroundImageAndText18 text="Intelligence" />
                          </div>
                        </div>
                        <div
                          className="absolute h-[33px] left-0 top-[21px] w-[328px]"
                          data-name="p"
                        >
                          <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[16.5px] left-0 not-italic text-[11px] text-[rgba(255,255,255,0.4)] top-0 tracking-[0.0645px] w-[324px]">
                            Patterns across tools: churn risk, expansion signals, blockers — with
                            evidence
                          </p>
                        </div>
                        <div
                          className="absolute h-[52px] left-0 top-[64.5px] w-[339px]"
                          data-name="Container"
                        >
                          <div
                            className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-0 pb-px pl-[8px] pr-[9.938px] pt-[4.5px] rounded-[5px] top-0 w-[101.75px]"
                            data-name="Container"
                          >
                            <div
                              aria-hidden="true"
                              className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                            />
                            <PBackgroundImageAndText19 text="Risk Detection" />
                          </div>
                          <div
                            className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-[108.75px] pb-px pl-[8px] pr-[11.141px] pt-[4.5px] rounded-[5px] top-0 w-[123.766px]"
                            data-name="Container"
                          >
                            <div
                              aria-hidden="true"
                              className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                            />
                            <PBackgroundImageAndText19 text="Expansion Signals" />
                          </div>
                          <div
                            className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-[239.52px] pb-px pl-[8px] pr-[9.125px] pt-[4.5px] rounded-[5px] top-0 w-[92.469px]"
                            data-name="Container"
                          >
                            <div
                              aria-hidden="true"
                              className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                            />
                            <PBackgroundImageAndText19 text="Next Actions" />
                          </div>
                          <div
                            className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-0 pb-px pl-[8px] pr-[9.094px] pt-[4.5px] rounded-[5px] top-[29.5px] w-[63.016px]"
                            data-name="Container"
                          >
                            <div
                              aria-hidden="true"
                              className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                            />
                            <PBackgroundImageAndText19 text="Scoring" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute content-stretch flex h-[21px] items-start justify-center left-0 pt-[3.5px] top-[146.5px] w-[418px]"
                    data-name="Container"
                  >
                    <div
                      className="bg-gradient-to-b from-[rgba(255,255,255,0.2)] h-[14px] shrink-0 to-[rgba(0,0,0,0)] w-px"
                      data-name="Container"
                    />
                  </div>
                </div>
                <div
                  className="absolute bg-[rgba(255,255,255,0.04)] h-[100.5px] left-0 rounded-[14px] top-[517.5px] w-[418px]"
                  data-name="Container"
                >
                  <div
                    className="absolute border border-[rgba(255,255,255,0.1)] border-solid h-[100.5px] left-0 rounded-[14px] top-0 w-[418px]"
                    data-name="Container"
                  />
                  <div
                    className="absolute h-[100.5px] left-0 top-0 w-[418px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute bg-[#3f5185] left-[15px] rounded-[11px] size-[35px] top-[15px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute bg-[rgba(255,255,255,0)] border border-[rgba(255,255,255,0.1)] border-solid left-0 rounded-[11px] shadow-[0px_10px_15px_0px_rgba(0,0,0,0.1),0px_4px_6px_0px_rgba(0,0,0,0.1)] size-[35px] top-0"
                        data-name="Container"
                      />
                      <div className="absolute left-0 size-[35px] top-0" data-name="Container">
                        <div
                          className="absolute content-stretch flex flex-col items-start left-[10.5px] size-[14px] top-[10.5px]"
                          data-name="Container"
                        >
                          <div
                            className="h-[14px] overflow-clip relative shrink-0 w-full"
                            data-name="svg"
                          >
                            <div
                              className="absolute contents inset-[8.33%_16.67%_8.32%_16.67%]"
                              data-name="ShieldCheck"
                            >
                              <div
                                className="absolute inset-[8.33%_16.67%_8.32%_16.67%]"
                                data-name="Vector"
                              >
                                <div className="absolute inset-[-5%_-6.25%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 10.5 12.8353"
                                  >
                                    <path
                                      d={svgPaths.pdf12400}
                                      id="Vector"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                              <div className="absolute inset-[41.67%_37.5%]" data-name="Vector_2">
                                <div className="absolute inset-[-25%_-16.67%]">
                                  <svg
                                    className="block size-full"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    viewBox="0 0 4.66667 3.50001"
                                  >
                                    <path
                                      d={svgPaths.pa39cb00}
                                      id="Vector_2"
                                      stroke="var(--stroke-0, white)"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.16667"
                                    />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      className="absolute h-[70.5px] left-[64px] top-[15px] w-[339px]"
                      data-name="Container"
                    >
                      <div
                        className="absolute h-[17.5px] left-0 top-0 w-[339px]"
                        data-name="Container"
                      >
                        <PBackgroundImageAndText17 text="04" additionalClassNames="w-[16.563px]" />
                        <div
                          className="absolute content-stretch flex flex-col h-[17.5px] items-start left-[27.09px] pr-[1.875px] top-0 w-[45.766px]"
                          data-name="Container"
                        >
                          <PBackgroundImageAndText18 text="Control" />
                        </div>
                      </div>
                      <div
                        className="absolute h-[16.5px] left-0 top-[21px] w-[289.813px]"
                        data-name="p"
                      >
                        <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[16.5px] left-0 not-italic text-[11px] text-[rgba(255,255,255,0.4)] top-0 tracking-[0.0645px] whitespace-nowrap">
                          AI proposes. Humans approve. Everything is auditable.
                        </p>
                      </div>
                      <div
                        className="absolute h-[22.5px] left-0 top-[48px] w-[339px]"
                        data-name="Container"
                      >
                        <div
                          className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-0 pb-px pl-[8px] pr-[9.516px] pt-[4.5px] rounded-[5px] top-0 w-[106.891px]"
                          data-name="Container"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                          />
                          <PBackgroundImageAndText19 text="Approval Gates" />
                        </div>
                        <div
                          className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-[113.88px] pb-px pl-[8px] pr-[8.422px] pt-[4.5px] rounded-[5px] top-0 w-[43.938px]"
                          data-name="Container"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                          />
                          <PBackgroundImageAndText19 text="RBAC" />
                        </div>
                        <div
                          className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-[164.83px] pb-px pl-[8px] pr-[9.391px] pt-[4.5px] rounded-[5px] top-0 w-[80.938px]"
                          data-name="Container"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                          />
                          <PBackgroundImageAndText19 text="Audit Trail" />
                        </div>
                        <div
                          className="absolute bg-[rgba(255,255,255,0.05)] content-stretch flex flex-col h-[22.5px] items-start left-[252.77px] pb-px pl-[8px] pr-[8.734px] pt-[4.5px] rounded-[5px] top-0 w-[67.391px]"
                          data-name="Container"
                        >
                          <div
                            aria-hidden="true"
                            className="absolute border border-[rgba(255,255,255,0.05)] border-solid inset-0 pointer-events-none rounded-[5px]"
                          />
                          <PBackgroundImageAndText19 text="Evidence" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="absolute bg-[rgba(255,255,255,0.95)] h-[56px] left-0 top-[4122px] w-[1558px]"
              data-name="Container"
            >
              <div
                className="absolute bg-[rgba(255,255,255,0)] border-[#f1f5f9] border-b border-solid h-[56px] left-0 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.1)] top-0 w-[1558px]"
                data-name="Container"
              />
              <div
                className="absolute h-[34px] left-[247px] top-[10.5px] w-[1064px]"
                data-name="Container"
              >
                <div
                  className="absolute h-[24.5px] left-0 top-[4.75px] w-[179.547px]"
                  data-name="Container"
                >
                  <div
                    className="absolute content-stretch flex flex-col h-[17px] items-start left-0 top-[3.75px] w-[36px]"
                    data-name="Container"
                  >
                    <div
                      className="h-[17px] overflow-clip relative shrink-0 w-full"
                      data-name="svg"
                    >
                      <div className="absolute contents inset-0" data-name="Clip path group">
                        <div
                          className="absolute contents inset-[1.23%_0.21%_2.13%_0]"
                          data-name="svg"
                        >
                          <VectorBackgroundImage4>
                            <path
                              d={svgPaths.p2c3ea100}
                              fill="var(--fill-0, #3F5185)"
                              id="Vector"
                            />
                          </VectorBackgroundImage4>
                          <VectorBackgroundImage5>
                            <path
                              d={svgPaths.p12ec7100}
                              fill="var(--fill-0, #1E2A4A)"
                              id="Vector_2"
                            />
                          </VectorBackgroundImage5>
                          <VectorBackgroundImage6>
                            <path
                              d={svgPaths.p38c566d0}
                              fill="var(--fill-0, #3F5185)"
                              id="Vector_3"
                            />
                          </VectorBackgroundImage6>
                          <VectorBackgroundImage7>
                            <path
                              d={svgPaths.p13dc6480}
                              fill="var(--fill-0, #F54476)"
                              id="Vector_4"
                            />
                          </VectorBackgroundImage7>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute content-stretch flex flex-col h-[24.5px] items-start left-[44.75px] pr-[3.984px] pt-[-1px] top-0 w-[134.797px]"
                    data-name="Container"
                  >
                    <div className="h-[24.5px] relative shrink-0 w-full" data-name="p">
                      <BackgroundImage1
                        text="Integrate"
                        text1="Wise"
                        additionalClassNames="top-[12px]"
                      />
                    </div>
                  </div>
                </div>
                <div
                  className="absolute h-[34px] left-[324.28px] top-0 w-[739.719px]"
                  data-name="Container"
                >
                  <div
                    className="absolute bg-[#1e2a4a] content-stretch flex flex-col h-[34px] items-start left-[569.33px] pl-[22.203px] pr-[22.594px] pt-[8.75px] rounded-[33554400px] top-0 w-[170.391px]"
                    data-name="Container"
                  >
                    <div className="h-[16.5px] relative shrink-0 w-full" data-name="p">
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[63px] not-italic text-[11px] text-center text-white top-0 tracking-[1.7145px] uppercase whitespace-nowrap">
                        Request Access
                      </p>
                    </div>
                  </div>
                  <div
                    className="absolute h-[30.5px] left-0 rounded-[33554400px] top-[1.75px] w-[111.016px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[16.5px] left-[15.34px] top-[7px] w-[67.328px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[34px] not-italic text-[#1e2a4a] text-[11px] text-center top-0 tracking-[1.7145px] uppercase whitespace-nowrap">
                        Product
                      </p>
                    </div>
                    <div
                      className="absolute content-stretch flex flex-col items-start left-[86.52px] size-[10.5px] top-[10px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[10.5px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <ChevronDownBackgroundImage />
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[30.5px] left-[112.77px] rounded-[33554400px] top-[1.75px] w-[125.547px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[16.5px] left-[16.24px] top-[7px] w-[80.516px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[40.5px] not-italic text-[#1e2a4a] text-[11px] text-center top-0 tracking-[1.7145px] uppercase whitespace-nowrap">
                        Solutions
                      </p>
                    </div>
                    <div
                      className="absolute content-stretch flex flex-col items-start left-[101.05px] size-[10.5px] top-[10px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[10.5px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <ChevronDownBackgroundImage />
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[30.5px] left-[240.05px] rounded-[33554400px] top-[1.75px] w-[128.391px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[16.5px] left-[15.2px] top-[7px] w-[83.609px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[42px] not-italic text-[#1e2a4a] text-[11px] text-center top-0 tracking-[1.7145px] uppercase whitespace-nowrap">
                        Resources
                      </p>
                    </div>
                    <div
                      className="absolute content-stretch flex flex-col items-start left-[103.91px] size-[10.5px] top-[10px]"
                      data-name="Container"
                    >
                      <div
                        className="h-[10.5px] overflow-clip relative shrink-0 w-full"
                        data-name="svg"
                      >
                        <ChevronDownBackgroundImage />
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute h-[30.5px] left-[370.22px] rounded-[33554400px] top-[1.75px] w-[88.813px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[16.5px] left-[14px] top-[7px] w-[57.891px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[29.5px] not-italic text-[#1e2a4a] text-[11px] text-center top-0 tracking-[1.7145px] uppercase whitespace-nowrap">
                        Pricing
                      </p>
                    </div>
                  </div>
                  <div
                    className="absolute h-[30.5px] left-[460.8px] rounded-[33554400px] top-[1.75px] w-[96.266px]"
                    data-name="Container"
                  >
                    <div
                      className="absolute h-[16.5px] left-[14px] top-[7px] w-[68.078px]"
                      data-name="p"
                    >
                      <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[34.5px] not-italic text-[#1e2a4a] text-[11px] text-center top-0 tracking-[1.7145px] uppercase whitespace-nowrap">
                        Contact
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-[#1e2a4a] h-[580.25px] relative shrink-0 w-full" data-name="div">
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
                    <SvgBackgroundImage>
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
                    </SvgBackgroundImage>
                    <div
                      className="flex-[1_0_0] h-[24.5px] min-h-px min-w-px relative"
                      data-name="Text"
                    >
                      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                        <BackgroundImage
                          text="Integrate"
                          text1="Wise"
                          additionalClassNames="top-[-1px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <PBackgroundImageAndText13
                  text="The integration intelligence workspace that makes your tools smarter every day — empowered by AI, with humans always in control."
                  additionalClassNames="w-[280px]"
                />
                <div
                  className="absolute content-stretch flex gap-[10.5px] h-[31.5px] items-start left-0 top-[142.63px] w-[304.328px]"
                  data-name="Container"
                >
                  <ABackgroundImage>
                    <SocialIconBackgroundImage>
                      <path
                        d={svgPaths.p4346300}
                        id="Vector"
                        stroke="var(--stroke-0, white)"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity="0.3"
                        strokeWidth="1.16667"
                      />
                    </SocialIconBackgroundImage>
                  </ABackgroundImage>
                  <ABackgroundImage>
                    <SocialIconBackgroundImage>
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
                    </SocialIconBackgroundImage>
                  </ABackgroundImage>
                  <ABackgroundImage>
                    <SocialIconBackgroundImage>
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
                    </SocialIconBackgroundImage>
                  </ABackgroundImage>
                  <ABackgroundImage>
                    <SocialIconBackgroundImage>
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
                    </SocialIconBackgroundImage>
                  </ABackgroundImage>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[332.33px] top-0 w-[138.172px]"
                data-name="Container"
              >
                <BackgroundImageAndText text="Platform" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[180.25px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Overview"
                      additionalClassNames="h-[19.5px] w-[70.031px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Architecture"
                      additionalClassNames="h-[19.5px] w-[89.172px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Features"
                      additionalClassNames="h-[19.5px] w-[66.344px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Security"
                      additionalClassNames="h-[19.5px] w-[63.625px]"
                    />
                  </div>
                  <div className="h-[39px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Enterprise Integration"
                      additionalClassNames="h-[39px] w-[138.172px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="AI Pillars"
                      additionalClassNames="h-[19.5px] w-[65.891px]"
                    />
                  </div>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[498.5px] top-0 w-[138.156px]"
                data-name="Container"
              >
                <BackgroundImageAndText text="Solutions" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[160.75px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Use Cases"
                      additionalClassNames="h-[19.5px] w-[77.641px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Customer Success"
                      additionalClassNames="h-[19.5px] w-[128.125px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Revenue Operations"
                      additionalClassNames="h-[19.5px] w-[137.047px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <BackgroundImage2 additionalClassNames="w-[122.703px]">{`Founders & Execs`}</BackgroundImage2>
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Operations"
                      additionalClassNames="h-[19.5px] w-[80.609px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <BackgroundImage2 additionalClassNames="w-[91.797px]">{`IT & Security`}</BackgroundImage2>
                  </div>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[664.66px] top-0 w-[138.172px]"
                data-name="Container"
              >
                <BackgroundImageAndText text="Resources" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[160.75px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Blog"
                      additionalClassNames="h-[19.5px] w-[40.016px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Documentation"
                      additionalClassNames="h-[19.5px] w-[106.875px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Guides"
                      additionalClassNames="h-[19.5px] w-[55.406px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Webinars"
                      additionalClassNames="h-[19.5px] w-[69.969px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Case Studies"
                      additionalClassNames="h-[19.5px] w-[93.422px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Newsletter"
                      additionalClassNames="h-[19.5px] w-[79.531px]"
                    />
                  </div>
                </div>
              </div>
              <div
                className="absolute content-stretch flex flex-col gap-[17.5px] h-[214.25px] items-start left-[830.83px] top-0 w-[138.172px]"
                data-name="Container"
              >
                <BackgroundImageAndText text="Company" />
                <div
                  className="content-stretch flex flex-col gap-[8.75px] h-[132.5px] items-start relative shrink-0 w-full"
                  data-name="ul"
                >
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Contact"
                      additionalClassNames="h-[19.5px] w-[61.438px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Pricing"
                      additionalClassNames="h-[19.5px] w-[55.359px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Support"
                      additionalClassNames="h-[19.5px] w-[62.203px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Legal"
                      additionalClassNames="h-[19.5px] w-[45.5px]"
                    />
                  </div>
                  <div className="h-[19.5px] relative shrink-0 w-full" data-name="li">
                    <ButtonBackgroundImageAndText
                      text="Careers"
                      additionalClassNames="h-[19.5px] w-[60.625px]"
                    />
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
                  <PBackgroundImageAndText16
                    text="© 2026 IntegrateWise Inc."
                    additionalClassNames="left-0 w-[192.906px]"
                  />
                  <PBackgroundImageAndText16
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
                  <BackgroundImageAndText2
                    text="Terms"
                    additionalClassNames="left-[74.88px] w-[44.969px]"
                  />
                  <BackgroundImageAndText3
                    text="Security"
                    additionalClassNames="left-[137.34px] w-[66.297px]"
                  />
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
        </div>
      </div>
      <div
        className="absolute left-0 size-0 top-[876px]"
        data-name="Grammarly-desktop-integration"
      />
      <div
        className="absolute bg-[rgba(255,255,255,0.95)] content-stretch flex flex-col h-[56px] items-start left-0 pb-px pt-[10.5px] px-[28px] top-[4868px] w-[1025px]"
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
              <SvgBackgroundImage>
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
              </SvgBackgroundImage>
              <div className="flex-[1_0_0] h-[24.5px] min-h-px min-w-px relative" data-name="span">
                <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
                  <BackgroundImage1
                    text="Integrate"
                    text1="Wise"
                    additionalClassNames="top-[-1px]"
                  />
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
                <ChevronDownBackgroundImage1 additionalClassNames="left-[86.52px]" />
              </div>
              <div
                className="absolute h-[30.5px] left-[112.77px] rounded-[33554400px] top-[1.75px] w-[125.547px]"
                data-name="button"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[56.5px] not-italic text-[#1e2a4a] text-[11px] text-center top-[7px] tracking-[1.7145px] uppercase whitespace-nowrap">
                  Solutions
                </p>
                <ChevronDownBackgroundImage1 additionalClassNames="left-[101.05px]" />
              </div>
              <div
                className="absolute h-[30.5px] left-[240.06px] rounded-[33554400px] top-[1.75px] w-[128.406px]"
                data-name="button"
              >
                <p className="-translate-x-1/2 absolute font-['Inter:Black',sans-serif] font-black leading-[16.5px] left-[57px] not-italic text-[#1e2a4a] text-[11px] text-center top-[7px] tracking-[1.7145px] uppercase whitespace-nowrap">
                  Resources
                </p>
                <ChevronDownBackgroundImage1 additionalClassNames="left-[103.91px]" />
              </div>
              <ButtonBackgroundImageAndText1
                text="Pricing"
                additionalClassNames="left-[370.22px] w-[88.828px]"
              />
              <ButtonBackgroundImageAndText1
                text="Contact"
                additionalClassNames="left-[460.8px] w-[96.281px]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
