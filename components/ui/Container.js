export default function Container({
  children,
  className = '',
  as: Component = 'div',
  ...props
}) {
  const merged = className
    ? `livora-container ${className}`
    : 'livora-container';

  return (
    <Component className={merged} {...props}>
      {children}
    </Component>
  );
}
