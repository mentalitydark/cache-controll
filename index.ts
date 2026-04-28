import { CacheControl } from "./CacheControl";
import { TimerValues } from "./TimerValues";

;(async () => {
  const cacheNumber = new CacheControl<number>(TimerValues.ONE_MINUTE);

  cacheNumber
    .set('number_01', 1)
    .set('number_02', 2, TimerValues.ONE_SECOND * 3, () => 4)
    .set('number_03', 3)
    
  setTimeout(() => {
    console.log(
      cacheNumber.get('number_01'),
      cacheNumber.get('number_02'),
      cacheNumber.get('number_03')
    )
  }, TimerValues.ONE_SECOND * 5);

  const cacheRandom = new CacheControl<number>(TimerValues.ONE_MINUTE);

  cacheRandom
    .set('random_01', Math.random())
    .set('random_02', Math.random(), TimerValues.ONE_SECOND * 3, () => Math.random())
    .set('random_03', Math.random())

  setTimeout(() => {
    console.log(
      cacheRandom.get('random_01'),
      cacheRandom.get('random_02'),
      cacheRandom.get('random_03')
    )
  }, TimerValues.ONE_MINUTE + TimerValues.ONE_SECOND * 10)
})();