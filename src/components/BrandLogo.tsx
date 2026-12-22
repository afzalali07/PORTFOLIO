import React from 'react';
import {
  siApachemaven,
  siC,
  siCplusplus,
  siCss,
  siDocker,
  siExpress,
  siFastapi,
  siGeeksforgeeks,
  siGit,
  siGithub,
  siHtml5,
  siHuggingface,
  siJavascript,
  siJenkins,
  siJsonwebtokens,
  siLangchain,
  siLeetcode,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siOpenapiinitiative,
  siPostman,
  siPrisma,
  siPytest,
  siPython,
  siPytorch,
  siReact,
  siScikitlearn,
  siSpring,
  siSpringboot,
  siSpringsecurity,
  siSqlite,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons';

export type BrandLogoKey =
  | 'java'
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'c'
  | 'cpp'
  | 'sql'
  | 'react'
  | 'nextjs'
  | 'tailwind'
  | 'html5'
  | 'css3'
  | 'springboot'
  | 'springsecurity'
  | 'springdata'
  | 'nodejs'
  | 'express'
  | 'fastapi'
  | 'openapi'
  | 'jwt'
  | 'mysql'
  | 'sqlite'
  | 'mongodb'
  | 'prisma'
  | 'chromadb'
  | 'huggingface'
  | 'langchain'
  | 'pytorch'
  | 'scikitlearn'
  | 'git'
  | 'github'
  | 'docker'
  | 'jenkins'
  | 'maven'
  | 'postman'
  | 'pytest'
  | 'vscode'
  | 'linkedin'
  | 'leetcode'
  | 'geeksforgeeks'
  | 'skillrack';

const SIMPLE_ICON_MAP: Partial<Record<BrandLogoKey, SimpleIcon>> = {
  python: siPython,
  javascript: siJavascript,
  typescript: siTypescript,
  c: siC,
  cpp: siCplusplus,
  react: siReact,
  nextjs: siNextdotjs,
  tailwind: siTailwindcss,
  html5: siHtml5,
  css3: siCss,
  springboot: siSpringboot,
  springsecurity: siSpringsecurity,
  springdata: siSpring,
  nodejs: siNodedotjs,
  express: siExpress,
  fastapi: siFastapi,
  openapi: siOpenapiinitiative,
  jwt: siJsonwebtokens,
  mysql: siMysql,
  sqlite: siSqlite,
  mongodb: siMongodb,
  prisma: siPrisma,
  huggingface: siHuggingface,
  langchain: siLangchain,
  pytorch: siPytorch,
  scikitlearn: siScikitlearn,
  git: siGit,
  github: siGithub,
  docker: siDocker,
  jenkins: siJenkins,
  maven: siApachemaven,
  postman: siPostman,
  pytest: siPytest,
  leetcode: siLeetcode,
  geeksforgeeks: siGeeksforgeeks,
};

const LOCAL_ASSET_MAP: Partial<Record<BrandLogoKey, string>> = {
  java: '/assets/logos/java.svg',
  vscode: '/assets/logos/vscode.svg',
  linkedin: '/assets/logos/linkedin.svg',
  sql: '/assets/logos/azuresqldatabase.svg',
  // ChromaDB has no distinct official icon in Simple Icons. Use its official wordmark asset.
  chromadb: '/assets/logos/chroma.ico',
  skillrack: '/assets/logos/skillrack-logo.gif',
};

interface BrandLogoProps {
  brand: BrandLogoKey;
  size?: number;
  className?: string;
  invertDark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  brand,
  size = 18,
  className = '',
  invertDark = false,
}) => {
  const localSrc = LOCAL_ASSET_MAP[brand];
  if (localSrc) {
    return (
      <img
        src={localSrc}
        alt=""
        width={size}
        height={size}
        className={`brand-logo-img ${className}`}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'inline-block',
          flexShrink: 0,
          borderRadius: brand === 'skillrack' ? 3 : 0,
        }}
        aria-hidden="true"
      />
    );
  }

  const icon = SIMPLE_ICON_MAP[brand];
  if (!icon) return null;

  // Use official brand color; if dark surface requests light contrast on dark hex (#000/#181717/#0A0A0A), switch to currentColor
  const isVeryDarkHex = ['000000', '181717', '0A0A0A', '2D3748'].includes(
    icon.hex.toUpperCase()
  );
  const fill = invertDark && isVeryDarkHex ? 'currentColor' : `#${icon.hex}`;

  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      className={`brand-logo-svg ${className}`}
      style={{ flexShrink: 0, display: 'inline-block' }}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
};
