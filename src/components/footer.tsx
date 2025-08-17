export default function Footer() {
  return (
    <footer className="py-4 px-4 md:px-6 border-t border-primary/20 mt-auto">
      <div className="container mx-auto text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Wireframe AI. All rights reserved.</p>
      </div>
    </footer>
  );
}
