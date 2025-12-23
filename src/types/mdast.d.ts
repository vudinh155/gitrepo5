import type { Parent, Literal } from "mdast";

declare module "mdast" {
  interface ContainerDirective extends Parent {
    type: "containerDirective";
    name: string;
    attributes?: Record<string, string | undefined>;
  }

  interface LeafDirective extends Literal {
    type: "leafDirective";
    name: string;
    attributes?: Record<string, string | undefined>;
  }

  interface TextDirective extends Literal {
    type: "textDirective";
    name: string;
    attributes?: Record<string, string | undefined>;
  }

  interface RootContentMap {
    containerDirective: ContainerDirective;
    leafDirective: LeafDirective;
    textDirective: TextDirective;
  }
}

declare module "mdast-util-directive" {
  export interface ContainerDirective {
    type: "containerDirective";
    name: string;
    attributes?: Record<string, string | undefined>;
    children: import("mdast").Content[];
    data?: {
      hName?: string;
      hProperties?: Record<string, unknown>;
    };
  }
}
