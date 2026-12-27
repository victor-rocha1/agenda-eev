// Gerado a partir do banco por "npm run tipos". Não edite à mão.
export interface Database {
  public: {
    Tables: {
      blocos: {
        Row: {
          compromisso_id: string;
          extra: boolean;
          id: string;
          nome: string;
          ordem: number;
          pulado: boolean;
        };
        Insert: {
          compromisso_id: string;
          extra?: boolean;
          id?: string;
          nome: string;
          ordem: number;
          pulado?: boolean;
        };
        Update: {
          compromisso_id?: string;
          extra?: boolean;
          id?: string;
          nome?: string;
          ordem?: number;
          pulado?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'blocos_compromisso_id_fkey';
            columns: ['compromisso_id'];
            isOneToOne: false;
            referencedRelation: 'repertorios';
            referencedColumns: ['compromisso_id'];
          },
        ];
      };
      compromissos: {
        Row: {
          atualizado_em: string;
          criado_em: string;
          data: string;
          descricao: string | null;
          exige_preparo: boolean;
          hora_fim: string | null;
          hora_inicio: string;
          id: string;
          local: string;
          motivo_cancelamento: string | null;
          participantes: Database['public']['Enums']['participantes_da_reuniao'] | null;
          status: Database['public']['Enums']['status_do_compromisso'];
          tipo: Database['public']['Enums']['tipo_de_compromisso'];
          titulo: string;
        };
        Insert: {
          atualizado_em?: string;
          criado_em?: string;
          data: string;
          descricao?: string | null;
          exige_preparo?: boolean;
          hora_fim?: string | null;
          hora_inicio: string;
          id?: string;
          local: string;
          motivo_cancelamento?: string | null;
          participantes?: Database['public']['Enums']['participantes_da_reuniao'] | null;
          status?: Database['public']['Enums']['status_do_compromisso'];
          tipo: Database['public']['Enums']['tipo_de_compromisso'];
          titulo: string;
        };
        Update: {
          atualizado_em?: string;
          criado_em?: string;
          data?: string;
          descricao?: string | null;
          exige_preparo?: boolean;
          hora_fim?: string | null;
          hora_inicio?: string;
          id?: string;
          local?: string;
          motivo_cancelamento?: string | null;
          participantes?: Database['public']['Enums']['participantes_da_reuniao'] | null;
          status?: Database['public']['Enums']['status_do_compromisso'];
          tipo?: Database['public']['Enums']['tipo_de_compromisso'];
          titulo?: string;
        };
        Relationships: [];
      };
      escala: {
        Row: {
          compromisso_id: string;
          id: string;
          nome: string;
          ordem: number;
          usuario_id: string | null;
        };
        Insert: {
          compromisso_id: string;
          id?: string;
          nome: string;
          ordem: number;
          usuario_id?: string | null;
        };
        Update: {
          compromisso_id?: string;
          id?: string;
          nome?: string;
          ordem?: number;
          usuario_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'escala_compromisso_id_fkey';
            columns: ['compromisso_id'];
            isOneToOne: false;
            referencedRelation: 'compromissos';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'escala_usuario_id_fkey';
            columns: ['usuario_id'];
            isOneToOne: false;
            referencedRelation: 'usuarios';
            referencedColumns: ['id'];
          },
        ];
      };
      musicas: {
        Row: {
          bloco_id: string;
          id: string;
          link: string | null;
          nome: string | null;
          ordem: number;
        };
        Insert: {
          bloco_id: string;
          id?: string;
          link?: string | null;
          nome?: string | null;
          ordem: number;
        };
        Update: {
          bloco_id?: string;
          id?: string;
          link?: string | null;
          nome?: string | null;
          ordem?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'musicas_bloco_id_fkey';
            columns: ['bloco_id'];
            isOneToOne: false;
            referencedRelation: 'blocos';
            referencedColumns: ['id'];
          },
        ];
      };
      registros: {
        Row: {
          acao: string;
          compromisso_id: string;
          criado_em: string;
          id: number;
          titulo: string;
          usuario_id: string | null;
        };
        Insert: {
          acao: string;
          compromisso_id: string;
          criado_em?: string;
          id?: never;
          titulo: string;
          usuario_id?: string | null;
        };
        Update: {
          acao?: string;
          compromisso_id?: string;
          criado_em?: string;
          id?: never;
          titulo?: string;
          usuario_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'registros_usuario_id_fkey';
            columns: ['usuario_id'];
            isOneToOne: false;
            referencedRelation: 'usuarios';
            referencedColumns: ['id'];
          },
        ];
      };
      repertorios: {
        Row: {
          atualizado_em: string;
          atualizado_por: string | null;
          compromisso_id: string;
          link_cifra: string | null;
          modelo: Database['public']['Enums']['modelo_de_repertorio'];
          versao: number;
        };
        Insert: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          compromisso_id: string;
          link_cifra?: string | null;
          modelo: Database['public']['Enums']['modelo_de_repertorio'];
          versao?: number;
        };
        Update: {
          atualizado_em?: string;
          atualizado_por?: string | null;
          compromisso_id?: string;
          link_cifra?: string | null;
          modelo?: Database['public']['Enums']['modelo_de_repertorio'];
          versao?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'repertorios_atualizado_por_fkey';
            columns: ['atualizado_por'];
            isOneToOne: false;
            referencedRelation: 'usuarios';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'repertorios_compromisso_id_fkey';
            columns: ['compromisso_id'];
            isOneToOne: true;
            referencedRelation: 'compromissos';
            referencedColumns: ['id'];
          },
        ];
      };
      usuarios: {
        Row: {
          criado_em: string;
          email: string;
          id: string;
          nome: string;
          papel: Database['public']['Enums']['papel_de_usuario'] | null;
        };
        Insert: {
          criado_em?: string;
          email: string;
          id: string;
          nome: string;
          papel?: Database['public']['Enums']['papel_de_usuario'] | null;
        };
        Update: {
          criado_em?: string;
          email?: string;
          id?: string;
          nome?: string;
          papel?: Database['public']['Enums']['papel_de_usuario'] | null;
        };
        Relationships: [];
      };
    };
    Views: {
      agenda_publica: {
        Row: {
          data: string | null;
          descricao: string | null;
          hora_fim: string | null;
          hora_inicio: string | null;
          id: string | null;
          local: string | null;
          motivo_cancelamento: string | null;
          status: Database['public']['Enums']['status_do_compromisso'] | null;
          tipo: Database['public']['Enums']['tipo_de_compromisso'] | null;
          titulo: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      eh_admin: { Args: never; Returns: boolean };
      eh_musico: { Args: never; Returns: boolean };
      excluir_minha_conta: { Args: never; Returns: undefined };
      listar_musicos: { Args: never; Returns: { id: string; nome: string }[] };
      salvar_musica: {
        Args: { p_compromisso: string; p_versao: number; p_dados: unknown };
        Returns: unknown;
      };
    };
    Enums: {
      modelo_de_repertorio: 'missa' | 'noite_louvor';
      papel_de_usuario: 'eev02' | 'eevadm';
      participantes_da_reuniao: 'todos' | 'musica' | 'administracao';
      status_do_compromisso: 'ativo' | 'cancelado';
      tipo_de_compromisso:
        'missa' | 'noite_louvor' | 'intercessao' | 'missao' | 'ensaio' | 'reuniao';
    };
    CompositeTypes: Record<never, never>;
  };
}
