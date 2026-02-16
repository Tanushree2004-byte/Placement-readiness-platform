function classNames(base, extra) {
  return extra ? `${base} ${extra}` : base
}

export function Card({ className, ...props }) {
  return (
    <div
      className={classNames(
        'rounded-md border border-[rgba(17,17,17,0.12)] bg-page',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }) {
  return (
    <div
      className={classNames(
        'flex flex-col gap-2 border-b border-[rgba(17,17,17,0.08)] px-6 py-4',
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }) {
  return (
    <h3
      className={classNames(
        'text-base font-semibold font-heading text-ink',
        className,
      )}
      {...props}
    />
  )
}

export function CardDescription({ className, ...props }) {
  return (
    <p
      className={classNames(
        'text-sm text-[rgba(17,17,17,0.7)] max-w-text',
        className,
      )}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }) {
  return (
    <div
      className={classNames('px-6 py-4 space-y-4', className)}
      {...props}
    />
  )
}

export function CardFooter({ className, ...props }) {
  return (
    <div
      className={classNames(
        'flex items-center justify-between gap-4 border-t border-[rgba(17,17,17,0.08)] px-6 py-4',
        className,
      )}
      {...props}
    />
  )
}

