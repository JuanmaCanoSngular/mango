import { NavLink } from 'react-router-dom';

export default function ExerciseNav() {
  return (
    <nav className="exercise-nav" aria-label="Exercises">
      <NavLink
        to="/exercise1"
        className={({ isActive }) =>
          isActive ? 'exercise-nav__link exercise-nav__link--active' : 'exercise-nav__link'
        }
      >
        Exercise 1
      </NavLink>
      <NavLink
        to="/exercise2"
        className={({ isActive }) =>
          isActive ? 'exercise-nav__link exercise-nav__link--active' : 'exercise-nav__link'
        }
      >
        Exercise 2
      </NavLink>
    </nav>
  );
}
