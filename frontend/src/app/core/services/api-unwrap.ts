import { map, type OperatorFunction } from 'rxjs';
import type { ApiResponseDto } from '../../dto/api-response.dto';

/** Takes `data` out of the success envelope. */
export function unwrap<T>(): OperatorFunction<ApiResponseDto<T>, T> {
  return map((res) => res.data);
}