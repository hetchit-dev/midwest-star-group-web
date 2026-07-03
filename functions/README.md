# Midwest Star Group Functions

This project contains Firebase Cloud Functions for the Midwest Star Group application.

## Deploying Functions

Deploy all functions:

```bash
firebase deploy --only functions
```

Deploy a specific function:

```bash
firebase deploy --only functions:helloWorld
```

## Firebase Project Selection

Use the production project:

```bash
firebase use midwest-start-group
```

OR

```bash
firebase use prod
```

Use the development project:

```bash
firebase use midwest-start-group-web-dev
```

OR

```bash
firebase use dev
```

## Notes

- Switch to the appropriate Firebase project before deploying.
- Use the production alias for live deployments and the development alias for testing changes.
