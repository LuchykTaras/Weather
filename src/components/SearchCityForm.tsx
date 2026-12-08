import { useEffect, useId } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Search, LoaderCircle } from 'lucide-react'
import styles from './weather.module.css'

const schema = z.object({ city: z.string().trim().min(2, 'Введіть щонайменше 2 символи').max(100, 'Не більше 100 символів') })
type SearchFormValues = z.infer<typeof schema>
interface Props { city: string; pending: boolean; onSearch: (city: string) => void }

export function SearchCityForm({ city, pending, onSearch }: Props) {
  const id = useId()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<SearchFormValues>({
    resolver: zodResolver(schema), defaultValues: { city },
  })
  useEffect(() => { reset({ city }) }, [city, reset])
  return (
    <form className={styles.searchForm} onSubmit={handleSubmit(values => onSearch(values.city))} noValidate>
      <label className={styles.srOnly} htmlFor={id}>Місто</label>
      <div className={styles.searchBox}>
        <Search size={19} aria-hidden="true" />
        <input id={id} {...register('city')} placeholder="Пошук міста" autoComplete="off" aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? `${id}-error` : undefined} />
        <button type="submit" disabled={isSubmitting || pending} aria-label="Знайти місто">
          {pending ? <LoaderCircle className={styles.spin} size={18} /> : 'Знайти'}
        </button>
      </div>
      {errors.city && <span id={`${id}-error`} className={styles.formError} role="alert">{errors.city.message}</span>}
    </form>
  )
}
