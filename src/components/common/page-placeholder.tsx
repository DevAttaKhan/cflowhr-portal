type PagePlaceholderProps = {
  title: string
  description: string
  nextSteps?: string[]
}

export const PagePlaceholder = ({
  title,
  description,
  nextSteps,
}: PagePlaceholderProps) => {
  return (
    <div className="flex flex-1 flex-col gap-4 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
          {description}
        </p>
      </div>
      {nextSteps?.length ? (
        <div className="border-border bg-muted/30 max-w-2xl rounded-lg border p-4">
          <p className="mb-2 text-sm font-medium">Planned work</p>
          <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
            {nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
