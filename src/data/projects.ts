export interface ProjectItem {
  name: string;
  year: string;
  summary: string;
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
}

export const projects: ProjectItem[] = [];
