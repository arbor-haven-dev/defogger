// Core database table interfaces

export interface Component {
  id: string;
  name: string;
  owner: string;
  status: 'planning' | 'in_development' | 'review' | 'production' | 'blocked';
  github_issue_id: number | null;
  github_project_url: string | null;
  spec_path: string | null;
  current_spec_version: number;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Dependency {
  id: string;
  component_id: string;
  depends_on_id: string;
  dependency_type: 'required' | 'optional';
  notes: string | null;
  created_at: string;
}

export interface SpecVersion {
  id: string;
  component_id: string;
  version_number: number;
  spec_path: string;
  status: 'draft' | 'sent' | 'locked' | 'production';
  locked_at: string | null;
  locked_to_developer: string | null;
  notes: string | null;
  created_at: string;
}

export interface ComponentResource {
  id: string;
  component_id: string;
  resource_type: 'database_table' | 'api_key' | 'external_service';
  resource_name: string;
  notes: string | null;
  created_at: string;
}

export interface SyncLog {
  id: string;
  sync_type: 'manual' | 'scheduled';
  source: 'github_projects' | 'github_repo';
  status: 'success' | 'partial' | 'failed';
  records_synced: number;
  error_message: string | null;
  synced_at: string;
}

// Extended interfaces for complex queries

export interface ComponentWithDependencies extends Component {
  depends_on_count: number;
  required_by_count: number;
}

export interface ComponentDetails extends Component {
  dependencies: Array<{
    depends_on: Component;
  }>;
  required_by: Array<{
    component: Component;
  }>;
  resources: ComponentResource[];
  specs: SpecVersion[];
}
