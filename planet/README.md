# Planet 1.6

Planet is a local project planner with numbered milestones, checklists, a monthly calendar and a timeline. A green underline marks finished milestones. A red border marks an active project with an unfinished milestone past its end date.

## Web

Serve this folder as a static site or run `python -m http.server 8080` here and open http://localhost:8080/. On GitHub Pages, open the site's `/planet/` path.

## Desktop

From this folder, install the development dependencies and run `npm start`. The first installation needs internet access. The Electron app runs offline.

## Storage

The web version stores changes in this browser on this origin. The Windows app keeps the existing Mineth Planner data directory for compatibility. These copies are independent. Planet does not sync to the parent LifeOS app or Supabase.
