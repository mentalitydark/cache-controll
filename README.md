# Cache Control

Um gerenciador de cache em memória simples, leve e fortemente tipado para TypeScript. Ele utiliza a estrutura nativa `Map` para garantir performance e oferece suporte nativo para expiração de itens (TTL - Time To Live) e renovação automática de valores.

## Funcionalidades

- **Tipagem Forte:** Utiliza Generics do TypeScript (`<T>`) para garantir que os dados cacheados mantenham seus tipos originais.
- **Tempo de Vida (TTL):** Defina quanto tempo um item deve permanecer válido no cache.
- **Renovação Automática (Research Callback):** Capacidade de fornecer uma função de fallback que recalcula e atualiza automaticamente o valor no cache assim que ele expira.
- **Singleton (Opcional):** Obtenha uma instância global facilmente para compartilhar o mesmo estado de cache em toda a sua aplicação.
- **Constantes de Tempo:** Acompanha o enum `TimerValues` com valores comuns (segundos, minutos, horas, dias) para facilitar a configuração do TTL.

## Estrutura de Arquivos

- `CacheControl.ts`: A classe principal que você irá instanciar e interagir.
- `CacheValue.ts`: Classe interna que encapsula o valor e gerencia a lógica de expiração.
- `TimerValues.ts`: Enum utilitário contendo valores em milissegundos.

## Como usar

### 1. Instanciação e Uso Básico

Você pode criar uma instância isolada do cache e definir tipos específicos para os dados.

```typescript
import { CacheControl } from './CacheControl';
import { TimerValues } from './TimerValues';

// Cria um cache onde os valores armazenados serão do tipo string
// O TTL padrão será de 1 minuto
const cache = new CacheControl<string>(TimerValues.ONE_MINUTE);

// Adicionando um valor
cache.set('token', 'abc-123-xyz');

// Recuperando um valor
const token = cache.get('token'); 
console.log(token); // 'abc-123-xyz'
```

### 2. Definindo TTL Específico por Item

Se quiser que um item dure mais ou menos que o padrão configurado, você pode passar o TTL diretamente no método `set`.

```typescript
import { CacheControl } from './CacheControl';
import { TimerValues } from './TimerValues';

const cache = new CacheControl<any>();

// Este item expira em 1 hora
cache.set('session', { userId: 1 }, TimerValues.ONE_HOUR);

// Este item expira em apenas 1 segundo
cache.set('fast_data', '123', TimerValues.ONE_SECOND);
```

### 3. Renovação Automática (Research Callback)

Você pode passar uma função de callback no momento de salvar o dado no cache. Se você tentar resgatar (`get`) este item e ele estiver expirado, o cache executará a função para gerar um novo valor, atualizará o cache e retornará o valor fresquinho.

```typescript
import { CacheControl } from './CacheControl';

const cache = new CacheControl<number>(1000); // TTL de 1 segundo

let contadorBase = 10;

cache.set(
  'contador', 
  contadorBase, 
  null, // Usa o TTL padrão (1000ms)
  () => {
    // Esta função só roda se o cache expirar
    console.log("Renovando o valor no cache...");
    return ++contadorBase;
  }
);

console.log(cache.get('contador')); // 10

setTimeout(() => {
  // Após 1.5 segundos, o valor expirou. O "get" chamará o callback automaticamente.
  console.log(cache.get('contador')); // Renovando o valor no cache... \n 11
}, 1500);
```

### 4. Instância Global (Singleton)

Se você precisa acessar o mesmo cache em múltiplos arquivos sem precisar passar a variável por parâmetro, utilize a instância global.

```typescript
// No arquivo A.ts
import { CacheControl } from './CacheControl';
import { TimerValues } from './TimerValues';

const globalCache = CacheControl.getInstanceGlobal<string>(TimerValues.ONE_HOUR);
globalCache.set('app_name', 'Meu Super App');
```

```typescript
// No arquivo B.ts
import { CacheControl } from './CacheControl';

const globalCache = CacheControl.getInstanceGlobal<string>();
console.log(globalCache.get('app_name')); // 'Meu Super App'
```

## Métodos Disponíveis (`CacheControl`)

- `set(key, value, ttl?, researchCallback?)`: Armazena um valor. Retorna a própria instância (permite encadeamento/chaining).
- `get(key, research?)`: Retorna o valor armazenado. Se expirado e tiver fallback, renova. Se expirado e sem fallback, deleta e retorna `null`.
- `delete(key)`: Remove um item específico pelo seu nome (chave).
- `clear()`: Limpa todo o cache de uma vez.
