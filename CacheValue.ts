/**
 * Classe que irá armazenar um valor e o tempo de vida até que seja expirado.
 * Permite informar uma callback que será utilizada (quando informada) para atualizar o valor quando expirado.
 * 
 * @template T O tipo do valor a ser armazenado no objeto de cache.
 */
export class CacheValue<T> {
  /** Valor real a ser armazenado. */
  private value: T;
  /** Timestamp (em milissegundos) apontando a data/hora em que o valor será considerado expirado. */
  private expiresAt: number = 0;
  /** Tempo de vida (Time To Live) original em milissegundos que foi configurado para este valor. */
  private ttl: number;
  /** Callback opcional utilizado para consultar/gerar um novo valor ao expirar. */
  private researchCallback?: () => T;

  /**
   * Cria um objeto gerenciador de um valor específico de cache.
   * 
   * @param {T} value Valor que será armazenado
   * @param {number} ttl Tempo, em milissegundos, que manterá o valor armazenado
   * @param {(() => T)} [researchCallback] Callback opcional que será utilizado para atualizar o valor quando expirado
   */
  constructor(value: T, ttl: number, researchCallback?: () => T) {
    this.value = value;
    this.ttl = ttl;
    this.researchCallback = researchCallback;
    
    this.generateExpiresAt();
  }

  /**
   * Retorna o valor interno mantido neste registro de cache.
   * 
   * @returns {T} Valor armazenado
   */
  public getValue(): T {
    return this.value;
  }

  /**
   * Verifica se o tempo de vida (TTL) do valor armazenado já se esgotou (passou da data de expiração).
   * 
   * @returns {boolean} Retorna se está expirado
   */
  public isExpired(): boolean {
    return Date.now() > this.expiresAt;
  }

  /**
   * Informa se foi fornecida e associada uma função de renovação (research) para este valor.
   * 
   * @returns {boolean} Retorna se tem callback para atualizar valor
   */
  public hasResearchCallback(): boolean {
    return this.researchCallback !== undefined;
  }

  /**
   * Atualiza o valor mantido invocando a função `researchCallback` (se existente) 
   * e regenera a data de expiração baseada no mesmo TTL configurado.
   */
  public research(): void {
    if (this.researchCallback) {
      this.value = this.researchCallback();
      
      this.generateExpiresAt();
    }
  }

  /**
   * Calcula e armazena o exato momento (em milissegundos) em que o valor irá expirar 
   * com base na data/hora atual somada ao TTL configurado.
   */
  private generateExpiresAt(): void {
    this.expiresAt = Date.now() + this.ttl;
  }

}