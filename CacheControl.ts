import { CacheValue } from "./CacheValue"
import { TimerValues } from "./TimerValues"

/**
 * Gerenciador de cache em memória utilizando um Map nativo.
 * Permite definir um tempo de vida (TTL) para os valores armazenados e
 * suporte opcional para reavaliação automática (research) de valores expirados.
 * 
 * @template T O tipo dos valores que serão armazenados neste cache.
 */
export class CacheControl<T> {
  /** Mapa interno que armazena os valores em cache, associados às chaves. */
  private cache = new Map<string, CacheValue<T>>()
  /** Tempo de vida (TTL) padrão, em milissegundos, para os novos itens adicionados sem TTL específico. */
  private ttlDefault: number
  /** Instância global em Singleton do CacheControl. */
  private static instance: CacheControl<any>

  /**
   * Cria uma nova instância de CacheControl.
   * 
   * @param {number} [ttlDefault=TimerValues.ONE_MINUTE] - O tempo de vida padrão em milissegundos para os itens.
   */
  public constructor(ttlDefault: number = TimerValues.ONE_MINUTE) {
    this.ttlDefault = ttlDefault
  }

  /**
   * Obtém a instância global do CacheControl (padrão Singleton).
   * Útil para compartilhar um mesmo cache em toda a aplicação.
   * 
   * @param {number} [ttl] - O tempo de vida padrão para a instância global, caso ela ainda não tenha sido criada.
   * @returns {CacheControl<T>} A instância global do CacheControl.
   */
  public static getInstanceGlobal<T>(ttl?: number): CacheControl<T> {
    if (!this.instance) {
      this.instance = new this<T>(ttl)
    }

    return this.instance
  }

  /**
   * Recupera um valor do cache através da sua chave.
   * 
   * @param {string} key - A chave de identificação do valor armazenado.
   * @param {boolean} [research=true] - Define se o valor deve ser renovado (se um callback de research estiver configurado e o valor expirado).
   * @returns {T | null} O valor armazenado ou null caso não exista, ou se estiver expirado e sem callback de renovação.
   */
  public get(key: string, research: boolean = true): T|null {
    if (this.cache.has(key)) {
      const cacheValue = this.cache.get(key) as CacheValue<T>

      if (cacheValue.isExpired()) {
        if (research && cacheValue.hasResearchCallback()) {
          cacheValue.research()
          return cacheValue.getValue()
        }

        this.cache.delete(key)
        return null
      }
      
      return cacheValue.getValue()
    }

    return null
  }

  /**
   * Salva ou atualiza um valor no cache.
   * 
   * @param {string} key - A chave de identificação para o valor.
   * @param {T} value - O valor que será armazenado.
   * @param {number | null} [ttl=null] - O tempo de vida específico para este item em milissegundos. Se omitido, usará o default.
   * @param {() => T} [researchCallback] - Função opcional que será executada para atualizar o valor quando ele expirar.
   * @returns {CacheControl<T>} A instância atual do cache (útil para encadeamento/chaining).
   */
  public set(key: string, value: T, ttl: number|null = null, researchCallback?: () => T): CacheControl<T> {
    const cacheValue = new CacheValue(value, ttl ?? this.ttlDefault, researchCallback)

    this.cache.set(key, cacheValue)

    return this;
  }

  /**
   * Remove manualmente um item específico do cache com base em sua chave.
   * 
   * @param {string} key - A chave do item a ser removido.
   */
  public delete(key: string): void {
    this.cache.delete(key)
  }

  /**
   * Limpa completamente o cache, removendo todos os itens armazenados.
   */
  public clear(): void {
    this.cache.clear()
  }

}