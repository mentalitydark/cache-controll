/**
 * Enum com valores de tempo em milissegundos úteis para configuração de TTL.
 */
export enum TimerValues {
  /**
   * Um segundo em milissegundos (1000 ms).
   */
  ONE_SECOND = 1000,
  /**
   * Um minuto em milissegundos (60.000 ms).
   */
  ONE_MINUTE = 60 * 1000,
  /**
   * Uma hora em milissegundos (3.600.000 ms).
   */
  ONE_HOUR = 60 * 60 * 1000,
  /**
   * Um dia em milissegundos (86.400.000 ms).
   */
  ONE_DAY = 24 * 60 * 60 * 1000
}