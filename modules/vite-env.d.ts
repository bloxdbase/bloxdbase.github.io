declare module "virtual:bloxd-language" {
  const language: {
    api: Array<{
      name: string;
      kind: "method" | "property";
      signature: string;
      description: string;
    }>;
    events: Array<{
      name: string;
      kind: "event";
      signature: string;
      description: string;
    }>;
    paths: Record<string, string[]>;
    declarations: Array<{ path: string; content: string }>;
    compilerOptions: {
      target?: string;
      module?: string;
      strict?: boolean;
      skipLibCheck?: boolean;
      allowSyntheticDefaultImports?: boolean;
    };
  };
  export default language;
}
