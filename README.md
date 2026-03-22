# GrowForward

An expo/react native app made for the MedSprint Hack-a-thon by John, Arabella, Kate, and Pushpita.

## Intent

To motivate patients with Muscular Dystrophy to maintain their exercise goals.

## What it is:

A gamified application that streamlines exercise and provides the user with measured rewards. 

## User Flow:

### Onboarding:
- Name, specific condition, and trouble areas are filled in
- User feedback defines their custom plan
### Exercising:
- The user fills in their fatigue level, which impacts their recommended exercises for the day - they're encouraged not to overwork
- All exercises are sorted by difficulty level, roughly adhering to the MRC scale
- From a list of exercises, the user is able to do the day's regimen all at once or select individual exercises if they can't do it all - all that matters is that they were able to make some form of progress
- The user is given time for breaks to avoid overexertion
### The Garden:
- Over time, the user is able to build a garden
- Every exercise earns coins, which are used to purchase flowers for a user's garden
- This model encourages long-term progress - the user is able to build their world over time, and this can only be done through measured, consistent progress
- This is meant to be accessible to all audiences - everyone, young and old, can find fulfillment in building their own custom world over time, whereas other options (action game, etc) might turn off those not used to it
### Consistency Score:
- As opposed to the general streak model, we have chosen to incorporate a consistency score
- For patients with MD, there may be days they are simply unable to do anything - hospital stays, overwhelming fatigue, etc, that would make a traditional streak model difficult to uphold, and, therefore, discouraging
- Our solution is a consistency score - as a measured percentage, it encourages the user to maintain a consistent workout schedule without excessive pressure to log in every single day, like a daily chore
- Different people will have different capabilities and this allows everyone to have their own idea of success

# Default expo build instructions:

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
